import * as pdfjsLib from 'pdfjs-dist';
import { recognizeImageText } from './ocrService';

// Configure the worker dynamically
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
}

export const extractTextFromPdf = async (file: File): Promise<string> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdfDocument = await loadingTask.promise;

    let fullText = '';

    for (let i = 1; i <= pdfDocument.numPages; i++) {
      const page = await pdfDocument.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');

      // Check for scanned page (very little text)
      if (pageText.length < 50) {
         fullText += `[Página ${i} - AVISO: Conteúdo predominantemente visual ou escaneado.]\n\n`;
      } else {
         fullText += `[Página ${i}]\n${pageText}\n\n`;
      }
    }

    return fullText;
  } catch (error) {
    console.error("Error parsing PDF:", error);
    throw new Error("Falha ao extrair texto do PDF.");
  }
};

export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

// Maximum file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

export const processFile = async (file: File): Promise<string> => {
    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
        throw new Error(`Arquivo muito grande: ${file.name}. Tamanho máximo permitido: 10MB.`);
    }

    if (file.type === "application/pdf") {
        return extractTextFromPdf(file);
    } else if (file.type.startsWith("image/")) {
        return recognizeImageText(file); // Uses OCR
    } else {
        return readFileAsText(file);
    }
};