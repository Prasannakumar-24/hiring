
import * as pdfjsLib from 'pdfjs-dist';

// Set worker source for PDF.js
// @ts-ignore
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.379/build/pdf.worker.min.mjs`;

/**
 * Handles file reading and text extraction.
 * Supports .txt, .md, and .pdf (via client-side parsing).
 */
export const extractTextFromFile = async (file: File): Promise<string> => {
  return new Promise(async (resolve, reject) => {
    try {
      // PDF Parsing using pdfjs-dist
      if (file.type === 'application/pdf') {
        try {
          const arrayBuffer = await file.arrayBuffer();
          const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
          const pdf = await loadingTask.promise;
          
          let fullText = '';
          const numPages = pdf.numPages;

          for (let i = 1; i <= numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            // @ts-ignore
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += pageText + '\n\n';
          }

          if (!fullText.trim()) {
             // Fallback if PDF is image-based
             resolve(`[PDF PARSED - NO TEXT FOUND]. This might be an image-only PDF. Filename: ${file.name}`);
          } else {
             resolve(fullText);
          }
        } catch (pdfErr: any) {
          console.error("PDF Parsing failed:", pdfErr);
          reject(new Error("Failed to parse PDF. Ensure it is not password protected."));
        }
      } 
      // Handle Text/Markdown
      else if (file.type === 'text/plain' || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          resolve(text);
        };
        reader.onerror = (e) => reject(new Error("Failed to read text file"));
        reader.readAsText(file);
      } 
      // Default fallback
      else {
        reject(new Error(`Unsupported file type: ${file.type}. Please upload PDF or TXT.`));
      }
    } catch (e: any) {
      reject(e);
    }
  });
};

export const downloadAsJson = (filename: string, data: any) => {
  const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(
    JSON.stringify(data, null, 2)
  )}`;
  const link = document.createElement("a");
  link.href = jsonString;
  link.download = `${filename}.json`;
  link.click();
};
