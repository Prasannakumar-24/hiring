
import { GoogleGenAI, Type } from "@google/genai";
import { RankingResult } from '../types';
import { globalRateLimiter } from '../utils/rateLimiter';
import { cleanResumeText } from '../utils/textProcessing';
import { generateEmbeddings, cosineSimilarity } from '../utils/vectorUtils';
import { VectorDB } from './vectorDbService';
import { log } from './loggerService';

export const rankCandidatesBulk = async (
  apiKey: string,
  candidates: { id: string; name: string; text: string }[],
  jobDescription: string
): Promise<RankingResult> => {
  if (!apiKey) throw new Error("API Key is missing");

  // Rate Limit Check
  await globalRateLimiter.waitForToken();

  const ai = new GoogleGenAI({ apiKey });

  // 1. CLEANING & PREP
  const cleanedCandidates = candidates.map(c => ({
    id: c.id,
    name: c.name,
    text: cleanResumeText(c.text)
  }));

  // 2. VECTOR EMBEDDING (Semantic Pre-Screening)
  // This simulates the "Retrieval" part of RAG.
  // We calculate similarity between JD and Resumes.
  let candidateScores: Record<string, number> = {};
  
  try {
    const textsToEmbed = [jobDescription, ...cleanedCandidates.map(c => c.text.slice(0, 2000))]; // Truncate for embedding efficiency
    const embeddings = await generateEmbeddings(apiKey, textsToEmbed);
    
    if (embeddings.length === textsToEmbed.length) {
        const jdVector = embeddings[0];
        const candidateVectors = embeddings.slice(1);
        
        cleanedCandidates.forEach((c, idx) => {
            const vector = candidateVectors[idx];
            const similarity = cosineSimilarity(jdVector, vector);
            candidateScores[c.id] = Math.round(similarity * 100); // Normalize to 0-100
            
            // SAVE TO VECTOR DB FOR RAG
            VectorDB.saveResumeVector(c.id, vector, {
                name: c.name,
                preview: c.text.slice(0, 200) + '...'
            });
        });
        
        log('SUCCESS', 'VectorDB', `Indexed ${cleanedCandidates.length} candidate embeddings`);
    }
  } catch (e) {
      console.warn("Vector embedding failed, proceeding with generative only.", e);
      log('WARN', 'VectorDB', 'Embedding generation failed or partial');
  }

  // 3. GENERATIVE RANKING (Reasoning)
  // We send the candidates to Gemini 2.5 Flash for deep reasoning.
  const prompt = `
    You are an expert HR Ranking System.
    
    JOB DESCRIPTION:
    ${jobDescription}

    CANDIDATES:
    ${JSON.stringify(cleanedCandidates.map(c => ({ 
        id: c.id, 
        name: c.name, 
        resume_excerpt: c.text.slice(0, 3000),
        semantic_match_score: candidateScores[c.id] || "N/A" // Feed the vector score to the model
    })))}

    Task:
    1. Analyze each candidate against the JD.
    2. Consider the 'semantic_match_score' (vector similarity) if provided, but prioritize your own reasoning on skills/experience.
    3. Assign a final match score (0-100).
    4. Rank them from best fit (1) to worst fit.
    5. Provide specific pros/cons for each.

    Return JSON matching the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rankedCandidates: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  rank: { type: Type.NUMBER },
                  matchScore: { type: Type.NUMBER },
                  reason: { type: Type.STRING },
                  pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                  cons: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            },
            topPickId: { type: Type.STRING },
            summary: { type: Type.STRING }
          }
        }
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const result = JSON.parse(text) as RankingResult;

    // Inject the semantic scores back into the result object
    result.rankedCandidates = result.rankedCandidates.map(rc => ({
        ...rc,
        semanticScore: candidateScores[rc.id]
    }));

    return result;
  } catch (error) {
    console.error("Ranking Error:", error);
    throw error;
  }
};
