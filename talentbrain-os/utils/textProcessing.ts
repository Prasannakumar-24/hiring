
/**
 * Simulates backend/helpers/text_cleaner.py
 * Cleans resume text to optimize token usage and sanitize input.
 */

export const cleanResumeText = (text: string): string => {
  if (!text) return "";

  // 1. Remove excessive whitespace
  let cleaned = text.replace(/\s+/g, ' ').trim();

  // 2. Remove common non-ASCII characters that might confuse the model
  cleaned = cleaned.replace(/[^\x20-\x7E\n]/g, '');

  return cleaned;
};

/**
 * Simulates basic PII redaction (Phone/Email)
 * In a real backend, this would use named entity recognition (NER).
 */
export const redactPII = (text: string): string => {
  if (!text) return "";

  // Redact Emails
  let redacted = text.replace(/\b[\w\.-]+@[\w\.-]+\.\w{2,4}\b/g, '[EMAIL_REDACTED]');

  // Redact Phone Numbers (Simple Pattern)
  redacted = redacted.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE_REDACTED]');

  return redacted;
};

/**
 * Simulates backend/helpers/pdf_parser.py
 * In a browser-only environment, extracting text from PDF requires heavy libraries like pdfjs-dist.
 * This is a placeholder that handles text files directly and prepares for PDF logic.
 */
export const extractTextFromFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (file.type === 'application/pdf') {
      // Placeholder for PDF parsing logic
      // Ideally, we would use pdfjs-dist here.
      resolve("PDF parsing is not fully supported in this lightweight demo. Please copy/paste text or upload .txt/.md files.");
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        resolve(text);
      };
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    }
  });
};
