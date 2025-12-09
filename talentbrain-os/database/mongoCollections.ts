
/**
 * Simulates database/mongo_collections/
 * NoSQL documents for unstructured data.
 */

export const MONGO_COLLECTIONS = {
  candidate_profiles: [
    {
      _id: "cand_001",
      name: "Alice Chen",
      metadata: { source: "LinkedIn", applied_date: "2024-02-10" },
      raw_resume: "Experienced React Developer with 5 years...",
      skills_graph: { nodes: 15, edges: 24, density: 0.8 }
    },
    {
      _id: "cand_002",
      name: "Bob Smith",
      metadata: { source: "Referral", applied_date: "2024-02-11" },
      raw_resume: "Backend Engineer specialized in Python...",
      skills_graph: { nodes: 12, edges: 18, density: 0.6 }
    }
  ],

  personality_profiles: [
    {
      candidate_id: "cand_001",
      ocean_scores: { openness: 0.8, conscientiousness: 0.9, extraversion: 0.6, agreeableness: 0.7, neuroticism: 0.2 },
      archetype: "The Architect"
    },
    {
      candidate_id: "cand_002",
      ocean_scores: { openness: 0.6, conscientiousness: 0.8, extraversion: 0.5, agreeableness: 0.8, neuroticism: 0.4 },
      archetype: "The Stabilizer"
    }
  ],

  psychological_safety: [
    {
      team_id: "team_alpha",
      safety_score: 8.5,
      anonymized_feedback: ["Great communication", "Feel safe to fail"],
      last_audit: "2024-01-15"
    }
  ]
};
