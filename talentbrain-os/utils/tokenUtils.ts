
/**
 * Simulates backend/helpers/tokenizer.py
 * Provides estimation of token counts to help manage context windows.
 */

// A simple heuristic for estimating tokens (approx 4 chars per token for English)
export const estimateTokenCount = (text: string): number => {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
};

export const formatTokenCount = (count: number): string => {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k tokens`;
  }
  return `${count} tokens`;
};

// Check if we are approaching the limit (e.g., for Flash model ~1M, but for safety ~30k in this UI)
export const isContextSafe = (text: string, limit: number = 30000): boolean => {
  return estimateTokenCount(text) <= limit;
};
