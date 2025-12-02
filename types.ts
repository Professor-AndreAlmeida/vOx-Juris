export interface Case {
  id: string;
  title: string;
  clientName: string;
  description: string;
  createdAt: number;
}

export interface CaseFile {
  id: string;
  caseId: string;
  fileName: string;
  extractedText: string;
  uploadDate: number;
}

export type PersonaType = 'JUDGE' | 'PROSECUTOR' | 'DEFENSE';

export interface Persona {
  id: string;
  name: string;
  type: PersonaType;
  style: string; // e.g., "Legalista", "Garantista"
  bias: string; // e.g., "Rigorous on deadlines"
  aggressiveness: number; // 1-10
  isFavorite?: boolean;
  isDefault?: boolean;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  usage?: UsageCost;
}

export interface Simulation {
  id: string;
  caseId: string;
  personaId: string;
  modelId: string;
  title?: string; // Optional title for the session
  messages: Message[];
  startedAt: number;
  lastUpdatedAt: number;
  cost: number;
}

export interface UsageCost {
  promptTokens: number;
  responseTokens: number;
  totalCostUSD: number;
}

export interface AIAnalysis {
  strengths: string[];
  weaknesses: string[];
  risks: string[];
  suggestions: string[];
  cost?: UsageCost;
}

export interface AIModel {
  id: string;
  name: string;
  description: string;
  pricing: {
    inputPer1M: number;
    outputPer1M: number;
  }
}
