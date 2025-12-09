
/**
 * Simulates database/vector_db/
 * Manages the "Physical" storage of embedding vectors.
 */

interface VectorRecord {
  id: string;
  vector: number[];
  metadata: any;
}

// In-memory store simulating vector_db/resume_embeddings/ and vector_db/interview_embeddings/
const resumeVectorStore: VectorRecord[] = [];
const interviewVectorStore: VectorRecord[] = [];

export const VectorDB = {
  
  // Simulates saving a file to vector_db/resume_embeddings/{id}.npy
  saveResumeVector: (id: string, vector: number[], metadata: any) => {
    const existing = resumeVectorStore.findIndex(r => r.id === id);
    if (existing >= 0) {
      resumeVectorStore[existing] = { id, vector, metadata };
    } else {
      resumeVectorStore.push({ id, vector, metadata });
    }
    console.log(`[VectorDB] Saved resume embedding for ${id} (${vector.length} dims)`);
  },

  // Simulates saving a file to vector_db/interview_embeddings/{id}.npy
  saveInterviewVector: (id: string, vector: number[], metadata: any) => {
    const existing = interviewVectorStore.findIndex(r => r.id === id);
    if (existing >= 0) {
      interviewVectorStore[existing] = { id, vector, metadata };
    } else {
      interviewVectorStore.push({ id, vector, metadata });
    }
    console.log(`[VectorDB] Saved interview embedding for ${id} (${vector.length} dims)`);
  },

  getStats: () => {
    return {
      resume_embeddings: {
        count: resumeVectorStore.length,
        dimensions: 768, // Gemini default
        path: 'database/vector_db/resume_embeddings/'
      },
      interview_embeddings: {
        count: interviewVectorStore.length,
        dimensions: 768,
        path: 'database/vector_db/interview_embeddings/'
      }
    };
  },

  // Simulates a Nearest Neighbor Search (KNN)
  queryResumes: (queryVector: number[], topK: number = 3) => {
    if (resumeVectorStore.length === 0) return [];
    
    // Calculate Cosine Similarity
    const scored = resumeVectorStore.map(record => {
      const similarity = calculateCosineSimilarity(queryVector, record.vector);
      return { ...record, score: similarity };
    });

    // Sort descending
    return scored.sort((a, b) => b.score - a.score).slice(0, topK);
  }
};

// Helper for math
function calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
