import { GoogleGenAI, Type, GenerateContentResponse, Content } from "@google/genai";
import { AIAnalysis, Persona, CaseFile, AIModel, UsageCost, Message } from "../types";

const getApiKey = () => localStorage.getItem("VOX_JURIS_API_KEY");

export const checkApiKey = () => !!getApiKey();

export const getAIClient = () => {
  const key = getApiKey();
  if (!key) throw new Error("API Key não configurada");
  return new GoogleGenAI({ apiKey: key });
};

// Definição dos Modelos e Preços (Estimativa por 1 Milhão de Tokens)
export const AVAILABLE_MODELS: AIModel[] = [
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    description: "Rápido, eficiente e de baixo custo. Ideal para tarefas rotineiras.",
    pricing: { inputPer1M: 0.10, outputPer1M: 0.40 }
  },
  {
    id: "gemini-3-pro-preview",
    name: "Gemini 3.0 Pro",
    description: "Alta capacidade de raciocínio lógico e complexo. Mais caro.",
    pricing: { inputPer1M: 1.25, outputPer1M: 5.00 }
  }
];

const calculateCost = (usage: any, modelId: string): UsageCost => {
  const model = AVAILABLE_MODELS.find(m => m.id === modelId);
  const promptTokens = usage?.promptTokenCount || 0;
  const responseTokens = usage?.candidatesTokenCount || 0;
  
  if (!model) return { promptTokens, responseTokens, totalCostUSD: 0 };

  const inputCost = (promptTokens / 1_000_000) * model.pricing.inputPer1M;
  const outputCost = (responseTokens / 1_000_000) * model.pricing.outputPer1M;

  return {
    promptTokens,
    responseTokens,
    totalCostUSD: inputCost + outputCost
  };
};

// Retry function with exponential backoff
export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  retries: number = 3,
  baseDelay: number = 1000 // 1 second
): Promise<T> => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) {
        // Last attempt, throw the error
        throw error;
      }

      // Calculate delay with exponential backoff and jitter
      const delay = baseDelay * Math.pow(2, i) + Math.random() * 1000;
      console.warn(`API call failed, retrying in ${delay}ms... (attempt ${i + 1}/${retries})`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw new Error("Should not reach here");
};

export const analyzeCaseWithGemini = async (
  files: CaseFile[],
  caseTitle: string,
  modelId: string = "gemini-2.5-flash"
): Promise<AIAnalysis> => {
  const fullContext = files.map(f => `Arquivo: ${f.fileName}\nConteúdo:\n${f.extractedText}`).join("\n\n");

  const prompt = `
    Analise o seguinte caso jurídico: "${caseTitle}".
    Com base nos arquivos fornecidos abaixo, identifique:
    1. Pontos Fortes
    2. Pontos Fracos
    3. Riscos Processuais
    4. Sugestões Estratégicas

    IMPORTANTE: Sempre que fizer uma afirmação factual, tente citar a fonte, ex: [Fonte: Contrato.pdf].

    Responda APENAS com um objeto JSON estruturado.

    Arquivos do Caso:
    ${fullContext.substring(0, 100000)}
  `;

  try {
    const response: GenerateContentResponse = await retryWithBackoff(async () => {
      const ai = getAIClient();
      return await ai.models.generateContent({
        model: modelId,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              risks: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            }
          }
        }
      });
    });

    if (response.text) {
      const data = JSON.parse(response.text) as AIAnalysis;
      data.cost = calculateCost(response.usageMetadata, modelId);
      return data;
    }
    throw new Error("Resposta vazia da IA");
  } catch (e) {
    console.error("Gemini Analysis Error:", e);
    throw e;
  }
};

export const createSimulationChat = (
  persona: Persona,
  caseFiles: CaseFile[],
  modelId: string = "gemini-2.5-flash",
  history: Message[] = []
) => {
  const ai = getAIClient();
  const caseContext = caseFiles.map(f => `--- ${f.fileName} ---\n${f.extractedText}`).join("\n\n");

  const systemInstruction = `
    Você é o(a) ${persona.type === 'JUDGE' ? 'Juiz(a)' : persona.type === 'PROSECUTOR' ? 'Promotor(a)' : 'Advogado(a) de Defesa'} ${persona.name}.

    SEUS TRAÇOS DE PERSONALIDADE:
    - Estilo: ${persona.style}
    - Viés: ${persona.bias}
    - Nível de Agressividade (1-10): ${persona.aggressiveness}

    SUA MISSÃO:
    Simular uma audiência ou debate jurídico sobre o caso apresentado.
    Aja estritamente dentro do seu papel. Critique falhas argumentativas.
    Use o conhecimento da Legislação Brasileira (CP, CPP, CC, CPC, Constituição).
    Mantenha o tom consistente com sua persona.

    CITAÇÕES:
    Ao se referir a provas ou fatos, cite o documento de origem: [Fonte: nome_do_arquivo].
  `;

  // Convert Message[] to Google's Content format
  const formattedHistory: Content[] = history.map(msg => ({
    role: msg.role === 'model' ? 'model' : 'user',
    parts: [{ text: msg.text }]
  }));

  const chat = ai.chats.create({
    model: modelId,
    config: {
      systemInstruction: systemInstruction,
    },
    history: formattedHistory
  });

  return {
    chat,
    initialContext: `CONTEXTO DOS AUTOS (LEIA E AGUARDE O INÍCIO DA AUDIÊNCIA):\n\n${caseContext}`,
    calculateUsage: (usage: any) => calculateCost(usage, modelId)
  };
};

export const createDocumentChat = (
  caseFiles: CaseFile[],
  modelId: string = "gemini-2.5-flash",
  history: Message[] = []
) => {
  const ai = getAIClient();
  const caseContext = caseFiles.map(f => `--- ARQUIVO: ${f.fileName} ---\n${f.extractedText}`).join("\n\n");

  const systemInstruction = `
    Você é um Assistente Jurídico de Elite do vOx Juris.
    Sua função é auxiliar o advogado respondendo perguntas estritamente baseadas nos documentos fornecidos (Autos do Processo).

    DIRETRIZES:
    1. Responda de forma direta e técnica.
    2. OBRIGATÓRIO: Cite qual arquivo contém a informação para cada afirmação, ex: [Fonte: Depoimento.pdf].
    3. Se a informação não estiver nos arquivos, diga claramente: "Não encontrei essa informação nos autos processados."
    4. Mantenha um tom profissional e colaborativo.
  `;

  // Convert Message[] to Google's Content format
  const formattedHistory: Content[] = history.map(msg => ({
    role: msg.role === 'model' ? 'model' : 'user',
    parts: [{ text: msg.text }]
  }));

  const chat = ai.chats.create({
    model: modelId,
    config: {
      systemInstruction: systemInstruction,
    },
    history: formattedHistory
  });

  // If we have history, we assume context was already injected previously.
  // If no history, we inject context in the first invisible turn or system prompt (but system prompt limit is tight).
  // Best approach: If new chat, the 'initialContext' will be used by the UI to send the first message.

  return {
    chat,
    initialContext: `ESTES SÃO OS DOCUMENTOS DO PROCESSO PARA ANÁLISE:\n\n${caseContext}`,
    calculateUsage: (usage: any) => calculateCost(usage, modelId)
  };
};