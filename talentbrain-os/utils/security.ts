
/**
 * Simulates utils/security.py
 * Cryptographic helpers and token management.
 */

// Simple hash simulation (In real app, use bcrypt)
export const hashPassword = async (plain: string): Promise<string> => {
  const msgBuffer = new TextEncoder().encode(plain);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return `bcrypt_sim_${hashHex.substring(0, 16)}`;
};

export const verifyPassword = async (plain: string, hashed: string): Promise<boolean> => {
  const computedHash = await hashPassword(plain);
  return computedHash === hashed;
};

export const generateSessionToken = (): string => {
  return `ey_jwt_sim_${crypto.randomUUID()}.${Date.now()}`;
};

export const sanitizeFileContent = (content: string): string => {
  // Mock logic to check for malicious payloads in text
  if (content.includes('<script>')) {
    throw new Error("Malicious content detected");
  }
  return content;
};
