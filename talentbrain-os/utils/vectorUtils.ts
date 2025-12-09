import { GoogleGenAI } from "@google/genai";

/**
 * Simulates backend/helpers/embedding_generator.py
 * Uses Gemini's text-embedding-004 model to generate 768-dimensional vectors.
 */

// Calculate Cosine Similarity between two vectors
export const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
  if (vecA.length !== vecB.length) throw new Error("Vector dimensions mismatch");
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return (dotProduct / (Math.sqrt(normA) * Math.sqrt(normB)));
};

// Generate Embeddings for a batch of texts
export const generateEmbeddings = async (apiKey: string, texts: string[]) => {
  if (!apiKey) throw new Error("API Key required for embeddings");
  
  const ai = new GoogleGenAI({ apiKey });
  
  try {
    // text-embedding-004 in @google/genai SDK usually supports single embedContent
    // Parallelize requests to simulate batching
    const promises = texts.map(async (text) => {
        const response = await ai.models.embedContent({
            model: "text-embedding-004",
            contents: text,
        });
        return response.embeddings?.[0]?.values || [];
    });

    const embeddings = await Promise.all(promises);
    return embeddings;
  } catch (e) {
    console.error("Embedding Error", e);
    return [];
  }
};