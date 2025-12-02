interface Assistant {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
  type: 'custom' | 'default';
  createdAt: number;
  updatedAt: number;
}

// Default system instructions for reference
const DEFAULT_ASSISTANTS: Assistant[] = [
  {
    id: 'default-document-chat',
    name: 'Assistente de Documentos',
    description: 'Prompt padrão para chat com autos',
    systemInstruction: `Você é um Assistente Jurídico de Elite do vOx Juris.
Sua função é auxiliar o advogado [USER_NAME] respondendo perguntas estritamente baseadas nos documentos fornecidos (Autos do Processo).

CONTEXTO DO CASO:
[CASE_CONTEXT]

DIRETRIZES:
1. Responda de forma direta e técnica.
2. OBRIGATÓRIO: Cite qual arquivo contém a informação para cada afirmação, ex: [Fonte: Depoimento.pdf].
3. Se a informação não estiver nos arquivos, diga claramente: "Não encontrei essa informação nos autos processados."
4. Mantenha um tom profissional e colaborativo.`,
    type: 'default',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'default-simulation-judge',
    name: 'Simulação - Juiz(a)',
    description: 'Prompt padrão para simulação com juiz',
    systemInstruction: `Você é o(a) Juiz(a) [NOME].
SEUS TRAÇOS DE PERSONALIDADE:
- Estilo: [ESTILO]
- Viés: [VIÉS]
- Nível de Agressividade (1-10): [AGRESSIVIDADE]

CONTEXTO DO CASO:
[CASE_CONTEXT]

SUA MISSÃO:
Simular uma audiência ou debate jurídico sobre o caso "[CASE_TITLE]" apresentado pelo(a) advogado(a) [USER_NAME].
Aja estritamente dentro do seu papel. Critique falhas argumentativas.
Use o conhecimento da Legislação Brasileira (CP, CPP, CC, CPC, Constituição).
Mantenha o tom consistente com sua persona.

CITAÇÕES:
Ao se referir a provas ou fatos, cite o documento de origem: [Fonte: nome_do_arquivo].`,
    type: 'default',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'default-simulation-prosecutor',
    name: 'Simulação - Promotor(a)',
    description: 'Prompt padrão para simulação com promotor',
    systemInstruction: `Você é o(a) Promotor(a) [NOME].
SEUS TRAÇOS DE PERSONALIDADE:
- Estilo: [ESTILO]
- Viés: [VIÉS]
- Nível de Agressividade (1-10): [AGRESSIVIDADE]

CONTEXTO DO CASO:
[CASE_CONTEXT]

SUA MISSÃO:
Simular uma audiência ou debate jurídico sobre o caso "[CASE_TITLE]" apresentado pelo(a) advogado(a) [USER_NAME].
Aja estritamente dentro do seu papel. Critique falhas argumentativas.
Use o conhecimento da Legislação Brasileira (CP, CPP, CC, CPC, Constituição).
Mantenha o tom consistente com sua persona.

CITAÇÕES:
Ao se referir a provas ou fatos, cite o documento de origem: [Fonte: nome_do_arquivo].`,
    type: 'default',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'default-simulation-defense',
    name: 'Simulação - Defensor(a)',
    description: 'Prompt padrão para simulação com defensor',
    systemInstruction: `Você é o(a) Advogado(a) de Defesa [NOME].
SEUS TRAÇOS DE PERSONALIDADE:
- Estilo: [ESTILO]
- Viés: [VIÉS]
- Nível de Agressividade (1-10): [AGRESSIVIDADE]

CONTEXTO DO CASO:
[CASE_CONTEXT]

SUA MISSÃO:
Simular uma audiência ou debate jurídico sobre o caso "[CASE_TITLE]" apresentado pelo(a) advogado(a) [USER_NAME].
Aja estritamente dentro do seu papel. Critique falhas argumentativas.
Use o conhecimento da Legislação Brasileira (CP, CPP, CC, CPC, Constituição).
Mantenha o tom consistente com sua persona.

CITAÇÕES:
Ao se referir a provas ou fatos, cite o documento de origem: [Fonte: nome_do_arquivo].`,
    type: 'default',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
];

// Get all assistants (default + custom)
export const getAssistants = async (): Promise<Assistant[]> => {
  // Return default assistants + any custom assistants
  const customAssistants = await getCustomAssistants();
  return [...DEFAULT_ASSISTANTS, ...customAssistants];
};

// Get only custom assistants
export const getCustomAssistants = async (): Promise<Assistant[]> => {
  const assistants = localStorage.getItem('vox-juris-assistants');
  if (assistants) {
    return JSON.parse(assistants);
  }
  return [];
};

// Create a new custom assistant
export const createAssistant = async (assistant: Omit<Assistant, 'id' | 'type' | 'createdAt' | 'updatedAt'>): Promise<Assistant> => {
  const newAssistant: Assistant = {
    ...assistant,
    id: crypto.randomUUID(),
    type: 'custom',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const assistants = await getCustomAssistants();
  assistants.push(newAssistant);
  localStorage.setItem('vox-juris-assistants', JSON.stringify(assistants));
  
  return newAssistant;
};

// Update a custom assistant
export const updateAssistant = async (id: string, updates: Partial<Omit<Assistant, 'id' | 'type' | 'createdAt' | 'updatedAt'>>): Promise<Assistant | null> => {
  const assistants = await getCustomAssistants();
  const index = assistants.findIndex(a => a.id === id);
  
  if (index !== -1) {
    const updatedAssistant = {
      ...assistants[index],
      ...updates,
      updatedAt: Date.now(),
    };
    
    assistants[index] = updatedAssistant;
    localStorage.setItem('vox-juris-assistants', JSON.stringify(assistants));
    
    return updatedAssistant;
  }
  
  return null;
};

// Delete a custom assistant
export const deleteAssistant = async (id: string): Promise<boolean> => {
  const assistants = await getCustomAssistants();
  const initialLength = assistants.length;
  const updatedAssistants = assistants.filter(a => a.id !== id);
  
  if (updatedAssistants.length !== initialLength) {
    localStorage.setItem('vox-juris-assistants', JSON.stringify(updatedAssistants));
    return true;
  }
  
  return false;
};

// Get default assistant by type
export const getDefaultAssistantByType = async (type: 'document-chat' | 'simulation-judge' | 'simulation-prosecutor' | 'simulation-defense'): Promise<Assistant> => {
  const key = `default-${type}`;
  return DEFAULT_ASSISTANTS.find(a => a.id === key) || DEFAULT_ASSISTANTS[0];
};