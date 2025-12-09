
/**
 * Simulates utils/validators.py
 * Input validation logic.
 */

import { FILE_UPLOAD_CONFIG } from './constants';

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isStrongPassword = (password: string): boolean => {
  // Min 8 chars, at least 1 number
  return password.length >= 8 && /\d/.test(password);
};

export const isValidFilename = (filename: string): boolean => {
  const ext = filename.split('.').pop()?.toLowerCase();
  return ext ? FILE_UPLOAD_CONFIG.ALLOWED_EXTENSIONS.includes(ext) : false;
};

export const sanitizeInput = (input: string): string => {
  // Simple XSS prevention simulation
  return input.replace(/</g, "&lt;").replace(/>/g, "&gt;");
};
