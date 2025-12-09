
/**
 * Simulates backend/config.py
 * Centralized configuration for the application.
 */

export const CONFIG = {
  APP_NAME: "TalentBrain OS",
  VERSION: "2.1.0",
  
  // Gemini Model Configurations
  MODELS: {
    CHAT: "gemini-2.5-flash",
    ANALYSIS: "gemini-2.5-flash",
    REASONING: "gemini-2.5-flash", // Used for Deep Dive
    EMBEDDING: "text-embedding-004",
    LIVE_AUDIO: "gemini-2.5-flash-native-audio-preview-09-2025"
  },

  // Analysis Thresholds
  THRESHOLDS: {
    MIN_MATCH_SCORE: 70,
    HIGH_BURNOUT_RISK: 75,
    LOW_TRUST_SCORE: 60,
    TOKEN_LIMIT_WARNING: 30000
  },

  // Feature Flags
  FEATURES: {
    ENABLE_LIVE_VOICE: true,
    ENABLE_VECTOR_SEARCH: true,
    ENABLE_ML_SIMULATION: true
  },

  // Mock System Constants
  SYSTEM: {
    MAX_CONCURRENT_REQUESTS: 5,
    RATE_LIMIT_REFILL: 2 // tokens per second
  }
};
