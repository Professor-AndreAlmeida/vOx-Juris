import { recognize } from 'tesseract.js';

export const recognizeImageText = async (file: File): Promise<string> => {
  try {
    const { data: { text } } = await recognize(
      file,
      'por', // Portuguese language
      { 
        logger: m => console.log(m) // Optional logging
      }
    );
    return text;
  } catch (error) {
    console.error("OCR Error:", error);
    return "[Erro no OCR: Não foi possível extrair texto da imagem. Verifique se é uma imagem válida.]";
  }
};