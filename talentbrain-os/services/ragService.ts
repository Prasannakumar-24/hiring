
import { GoogleGenAI } from "@google/genai";
import { VectorDB } from './vectorDbService';
import { generateEmbeddings } from '../utils/vectorUtils';
import { log } from './loggerService';

/**
 * Simulates backend/services/chat_ai_service.py
 * Implements RAG (Retrieval Augmented Generation) to answer questions based on the candidate pool.
 */

export const queryHrKnowledgeBase = async (
  apiKey: string,
  userQuery: string
): Promise<{ answer: string; sources: any[] }> => {
  if (!apiKey) throw new Error("API Key required");

  log('INFO', 'RAGService', `Processing query: "${userQuery}"`);

  const ai = new GoogleGenAI({ apiKey });

  // 1. GENERATE QUERY EMBEDDING
  let queryVector: number[] = [];
  try {
    const embeddings = await generateEmbeddings(apiKey, [userQuery]);
    if (embeddings.length > 0) {
        queryVector = embeddings[0];
    }
  } catch (e) {
    log('ERROR', 'RAGService', 'Failed to embed query');
    return { answer: "I'm having trouble searching the database right now.", sources: [] };
  }

  // 2. VECTOR SEARCH (Retrieval)
  const hits = VectorDB.queryResumes(queryVector, 3); // Top 3 matches
  log('INFO', 'VectorDB', `Found ${hits.length} semantic matches`);

  if (hits.length === 0) {
      return { 
          answer: "I couldn't find any relevant candidates in the vector database. Try ranking some candidates first to populate the index.", 
          sources: [] 
      };
  }

  // 3. GENERATE ANSWER (Augmentation)
  const context = hits.map(h => `Candidate: ${h.metadata.name}\nResume Snippet: ${h.metadata.preview}`).join('\n\n');
  
  const prompt = `
    You are an intelligent HR Assistant with access to a candidate database.
    
    USER QUERY: "${userQuery}"

    RETRIEVED CANDIDATES (CONTEXT):
    ${context}

    INSTRUCTIONS:
    - Answer the user's question based strictly on the retrieved candidates.
    - If a candidate matches well, highlight them.
    - Be concise and professional.
    - If the context doesn't answer the question, say so.
  `;

  try {
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt
      });

      return {
          answer: response.text || "No response generated.",
          sources: hits.map(h => ({ name: h.metadata.name, score: (h as any).score }))
      };

  } catch (e: any) {
      log('ERROR', 'RAGService', `LLM Generation failed: ${e.message}`);
      throw e;
  }
};
