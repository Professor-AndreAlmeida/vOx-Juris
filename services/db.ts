import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Case, CaseFile, Persona, Simulation, Message } from '../types';

interface VoxJurisDB extends DBSchema {
  cases: {
    key: string;
    value: Case;
    indexes: { 'by-date': number };
  };
  files: {
    key: string;
    value: CaseFile;
    indexes: { 'by-case': string };
  };
  personas: {
    key: string;
    value: Persona;
  };
  simulations: {
    key: string;
    value: Simulation;
    indexes: { 'by-case': string };
  };
  case_chats: {
    key: string;
    value: { caseId: string; messages: Message[] };
  };
}

const DB_NAME = 'vox-juris-db';
const DB_VERSION = 2;

const DEFAULT_PERSONAS: Persona[] = [
  {
    id: 'seed-judge-1',
    name: 'Dr. Roberto Ferro (Fictício)',
    type: 'JUDGE',
    style: 'Punitivista / Rigoroso',
    bias: 'Prioriza a ordem pública. Tende a aceitar provas indiciárias fortes e é impaciente com teses protelatórias.',
    aggressiveness: 8,
    isDefault: true,
    isFavorite: true
  },
  {
    id: 'seed-judge-2',
    name: 'Dra. Cecília Mello (Fictício)',
    type: 'JUDGE',
    style: 'Garantista Constitucional',
    bias: 'Extremamente técnica. Focada no devido processo legal, nulidades processuais e presunção de inocência.',
    aggressiveness: 6,
    isDefault: true
  },
  {
    id: 'seed-pros-1',
    name: 'Dr. Marcos Trovão (Fictício)',
    type: 'PROSECUTOR',
    style: 'Combativo / Midiático',
    bias: 'Usa retórica emocional forte, foca na moralidade e no impacto social do crime. Agressivo na inquirição.',
    aggressiveness: 9,
    isDefault: true
  },
  {
    id: 'seed-def-1',
    name: 'Dra. Sofia Águia (Fictício)',
    type: 'DEFENSE',
    style: 'Estrategista / Persuasiva',
    bias: 'Especialista em criar dúvida razoável. Explora contradições nos depoimentos e apela para o humanismo.',
    aggressiveness: 7,
    isDefault: true
  }
];

let dbPromise: Promise<IDBPDatabase<VoxJurisDB>>;

export const initDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<VoxJurisDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, newVersion, transaction) {
        // v1 Stores
        if (oldVersion < 1) {
            const caseStore = db.createObjectStore('cases', { keyPath: 'id' });
            caseStore.createIndex('by-date', 'createdAt');
    
            const fileStore = db.createObjectStore('files', { keyPath: 'id' });
            fileStore.createIndex('by-case', 'caseId');
    
            db.createObjectStore('personas', { keyPath: 'id' });
    
            const simStore = db.createObjectStore('simulations', { keyPath: 'id' });
            simStore.createIndex('by-case', 'caseId');
        }

        // v2 Stores
        if (oldVersion < 2) {
            db.createObjectStore('case_chats', { keyPath: 'caseId' });
        }
      },
    });
  }
  return dbPromise;
};

// Case Operations
export const getCases = async (): Promise<Case[]> => {
  const db = await initDB();
  return db.getAllFromIndex('cases', 'by-date');
};

export const saveCase = async (newCase: Case) => {
  const db = await initDB();
  return db.put('cases', newCase);
};

export const deleteCase = async (id: string) => {
  const db = await initDB();
  await db.delete('cases', id);
  // Cleanup related files, chats and simulations
  const tx = db.transaction(['files', 'case_chats', 'simulations'], 'readwrite');
  
  const fileIndex = tx.objectStore('files').index('by-case');
  let cursor = await fileIndex.openCursor(IDBKeyRange.only(id));
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  
  // Delete associated chat
  await tx.objectStore('case_chats').delete(id);

  // Delete associated simulations
  const simIndex = tx.objectStore('simulations').index('by-case');
  let simCursor = await simIndex.openCursor(IDBKeyRange.only(id));
  while (simCursor) {
    await simCursor.delete();
    simCursor = await simCursor.continue();
  }
  
  await tx.done;
};

// File Operations
export const getCaseFiles = async (caseId: string): Promise<CaseFile[]> => {
  const db = await initDB();
  return db.getAllFromIndex('files', 'by-case', caseId);
};

export const saveFile = async (file: CaseFile) => {
  const db = await initDB();
  return db.put('files', file);
};

export const deleteFile = async (id: string) => {
  const db = await initDB();
  return db.delete('files', id);
};

// Persona Operations
export const getPersonas = async (): Promise<Persona[]> => {
  const db = await initDB();
  const personas = await db.getAll('personas');
  
  // Se não houver personas, popular com as default (Seed)
  if (personas.length === 0) {
      const tx = db.transaction('personas', 'readwrite');
      const store = tx.objectStore('personas');
      for (const p of DEFAULT_PERSONAS) {
          await store.put(p);
      }
      await tx.done;
      return DEFAULT_PERSONAS;
  }
  
  return personas;
};

export const savePersona = async (persona: Persona) => {
  const db = await initDB();
  return db.put('personas', persona);
};

export const deletePersona = async (id: string) => {
  const db = await initDB();
  return db.delete('personas', id);
};

// Chat Persistence Operations
export const getCaseChat = async (caseId: string): Promise<Message[]> => {
    const db = await initDB();
    const result = await db.get('case_chats', caseId);
    return result ? result.messages : [];
};

export const saveCaseChat = async (caseId: string, messages: Message[]) => {
    const db = await initDB();
    return db.put('case_chats', { caseId, messages });
};

// Simulation Persistence Operations
export const getSimulations = async (): Promise<Simulation[]> => {
  const db = await initDB();
  return db.getAll('simulations');
};

export const saveSimulation = async (sim: Simulation) => {
  const db = await initDB();
  return db.put('simulations', sim);
};

export const deleteSimulation = async (id: string) => {
  const db = await initDB();
  return db.delete('simulations', id);
};