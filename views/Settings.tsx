import React, { useState, useEffect } from 'react';
import { Key, Check, AlertCircle, User, Save, Trash2, Eye, EyeOff, Plus, Edit3, Copy } from 'lucide-react';
import Button from '../components/Button';
import * as assistantService from '../services/assistantService';
import * as geminiService from '../services/geminiService';

interface Assistant {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
  type: 'custom' | 'default';
  createdAt: number;
  updatedAt: number;
}

const Settings: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [userName, setUserName] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [assistants, setAssistants] = useState<Assistant[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newAssistant, setNewAssistant] = useState({
    name: '',
    description: '',
    systemInstruction: ''
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedDefaultAssistant, setExpandedDefaultAssistant] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem('VOX_JURIS_API_KEY');
    const name = localStorage.getItem('VOX_JURIS_USER_NAME');
    if (key) setApiKey(key);
    if (name) setUserName(name);

    loadAssistants();
  }, []);

  const loadAssistants = async () => {
    const loadedAssistants = await assistantService.getAssistants();
    setAssistants(loadedAssistants);
  };

  const toggleDefaultAssistant = (id: string) => {
    setExpandedDefaultAssistant(expandedDefaultAssistant === id ? null : id);
  };

  const handleGenerateWithAI = async () => {
    if (!newAssistant.name.trim() || !newAssistant.description.trim()) {
      alert('Nome e descrição são obrigatórios para gerar instruções com IA');
      return;
    }

    setIsGenerating(true);

    try {
      const ai = geminiService.getAIClient();

      const prompt = `Você é um especialista em criação de prompts para agentes de IA jurídicos.
      Crie um prompt profissional e de alta qualidade para um assistente jurídico especializado em: ${newAssistant.name}.

      Descrição fornecida: ${newAssistant.description}

      O assistente jurídico deve seguir estas diretrizes:
      1. Ser claro, objetivo e seguir padrões profissionais do direito brasileiro
      2. Ter instruções específicas sobre como analisar documentos jurídicos
      3. Definir regras sobre como formular respostas e argumentações
      4. Incluir instruções sobre como lidar com diferentes tipos de documentos
      5. Ter instruções sobre como citar fontes e fundamentos legais
      6. Conter instruções sobre como manter o tom profissional adequado

      Use os seguintes placeholders onde apropriado:
      - [USER_NAME]: Nome do advogado
      - [CASE_CONTEXT]: Conteúdo dos arquivos do caso
      - [CASE_TITLE]: Título do caso
      - [NOME]: Nome da persona (na simulação)
      - [ESTILO]: Estilo da persona (na simulação)
      - [VIÉS]: Viés cognitivo da persona (na simulação)
      - [AGRESSIVIDADE]: Nível de agressividade da persona (na simulação)

      O prompt deve ser claro e bem estruturado, com seções para identidade do assistente, diretrizes de comportamento, instruções de resposta e exemplos se necessário.`;

      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "text/plain"
        }
      });

      if (result.text) {
        setNewAssistant({
          ...newAssistant,
          systemInstruction: result.text,
        });
      } else {
        throw new Error("Falha ao gerar instruções com IA");
      }
    } catch (error) {
      console.error("Error generating assistant with AI:", error);
      alert("Erro ao gerar instruções com IA. Por favor, tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    localStorage.setItem('VOX_JURIS_API_KEY', apiKey);
    localStorage.setItem('VOX_JURIS_USER_NAME', userName);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    localStorage.removeItem('VOX_JURIS_API_KEY');
    setApiKey('');
  };

  const handleCreateAssistant = async () => {
    if (!newAssistant.name.trim() || !newAssistant.systemInstruction.trim()) {
      alert('Nome e instruções do sistema são obrigatórios');
      return;
    }

    try {
      await assistantService.createAssistant({
        name: newAssistant.name,
        description: newAssistant.description,
        systemInstruction: newAssistant.systemInstruction
      });

      setNewAssistant({ name: '', description: '', systemInstruction: '' });
      setShowCreateForm(false);
      loadAssistants();
      alert('Assistente criado com sucesso!');
    } catch (error) {
      console.error('Error creating assistant:', error);
      alert('Erro ao criar assistente');
    }
  };

  const handleDeleteAssistant = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este assistente personalizado?')) {
      try {
        await assistantService.deleteAssistant(id);
        loadAssistants();
        alert('Assistente excluído com sucesso!');
      } catch (error) {
        console.error('Error deleting assistant:', error);
        alert('Erro ao excluir assistente');
      }
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-neutral-900">Configurações</h1>
        <p className="text-neutral-500 mt-1">Gerencie suas credenciais, perfil e assistentes personalizados</p>
      </div>

      {/* API Key and Profile Section */}
      <div className="bg-white p-8 rounded-none border border-neutral-300 shadow-sm space-y-8">

        {/* API Key Section */}
        <div className="border-b border-neutral-100 pb-8">
            <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-black text-white rounded-none">
                    <Key className="w-6 h-6" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-neutral-900">Google Gemini API Key</h2>
                    <p className="text-neutral-500 text-sm mt-1 leading-relaxed">
                        Chave necessária para o funcionamento da IA. Armazenada localmente.
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider">API Key</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                        type={showApiKey ? "text" : "password"}
                        className="w-full p-3 border border-neutral-300 rounded-none focus:border-black focus:ring-1 focus:ring-black outline-none font-mono text-sm bg-white"
                        placeholder="Cole sua chave aqui (AIza...)"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                      onClick={() => setShowApiKey(!showApiKey)}
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
            </div>

             <div className="mt-4 flex justify-between items-center">
                <button onClick={handleClear} className="text-neutral-400 text-xs uppercase tracking-wider hover:text-black transition-colors underline underline-offset-4">
                    Remover Chave
                </button>
            </div>
        </div>

        {/* User Profile Section */}
        <div>
            <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-white border border-black text-black rounded-none">
                    <User className="w-6 h-6" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-neutral-900">Perfil do Advogado</h2>
                    <p className="text-neutral-500 text-sm mt-1 leading-relaxed">
                        Como você será identificado nas simulações e na interface.
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider">Nome de Exibição</label>
                <input
                    type="text"
                    className="w-full p-3 border border-neutral-300 rounded-none focus:border-black focus:ring-1 focus:ring-black outline-none text-sm bg-white"
                    placeholder="Ex: Dr. Fulano de Tal"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                />
            </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-6 border-t border-neutral-100 flex justify-end">
             <Button onClick={handleSave} disabled={!apiKey || !userName} className="w-32">
                {saved ? <Check className="w-4 h-4" /> : 'Salvar Tudo'}
            </Button>
        </div>

        <div className="p-4 bg-neutral-50 text-neutral-600 border border-neutral-200 text-sm flex gap-3 items-start">
            <AlertCircle className="w-5 h-5 shrink-0 text-black" />
            <p>
                Certifique-se de que a chave tem permissões para os modelos <strong>gemini-2.5-flash</strong> e <strong>gemini-3-pro</strong>.
            </p>
        </div>
      </div>

      {/* Assistant Section */}
      <div className="bg-white p-8 rounded-none border border-neutral-300 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-white border border-black text-black rounded-none">
              <Edit3 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-neutral-900">Assistentes Personalizados</h2>
              <p className="text-neutral-500 text-sm mt-1 leading-relaxed">
                Crie assistentes personalizados com instruções específicas para diferentes áreas do direito
              </p>
            </div>
          </div>
          <button
            type="button"
            className="px-4 py-2 bg-black text-white hover:bg-neutral-800 rounded-none font-medium flex items-center gap-2 text-sm"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            <Plus className="w-4 h-4" /> {showCreateForm ? 'Cancelar' : 'Novo Assistente'}
          </button>
        </div>

        {/* Create Assistant Form */}
        {showCreateForm && (
          <div className="mb-8 p-6 bg-neutral-50 border border-neutral-200 rounded-none">
            <h3 className="text-lg font-bold mb-4">Criar Novo Assistente</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-2">Nome</label>
                <input
                  type="text"
                  className="w-full p-3 border border-neutral-300 rounded-none outline-none text-sm bg-white"
                  value={newAssistant.name}
                  onChange={(e) => setNewAssistant({...newAssistant, name: e.target.value})}
                  placeholder="Ex: Assistente de Direito Penal"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-2">Descrição (Opcional)</label>
                <input
                  type="text"
                  className="w-full p-3 border border-neutral-300 rounded-none outline-none text-sm bg-white"
                  value={newAssistant.description}
                  onChange={(e) => setNewAssistant({...newAssistant, description: e.target.value})}
                  placeholder="Breve descrição deste assistente"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-2">Instruções do Sistema</label>
                <div className="relative">
                  <textarea
                    className="w-full p-3 border border-neutral-300 rounded-none outline-none min-h-[200px] resize-y text-sm bg-white font-mono"
                    value={newAssistant.systemInstruction}
                    onChange={(e) => setNewAssistant({...newAssistant, systemInstruction: e.target.value})}
                    placeholder="Instruções para a IA - como ela deve se comportar, que tipo de respostas dar, etc.

Exemplos de placeholders que serão substituídos:
- [USER_NAME]: Nome do advogado
- [CASE_CONTEXT]: Conteúdo dos arquivos do caso
- [CASE_TITLE]: Título do caso
- [NOME]: Nome da persona (na simulação)
- [ESTILO]: Estilo da persona (na simulação)
- [VIÉS]: Viés cognitivo da persona (na simulação)
- [AGRESSIVIDADE]: Nível de agressividade da persona (na simulação)"
                  />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <button
                      type="button"
                      className="text-xs bg-neutral-200 hover:bg-neutral-300 px-2 py-1 rounded"
                      onClick={() => {
                        const placeholderInfo = `[USER_NAME]: Nome do advogado
[CASE_CONTEXT]: Conteúdo dos arquivos do caso
[CASE_TITLE]: Título do caso
[NOME]: Nome da persona (na simulação)
[ESTILO]: Estilo da persona (na simulação)
[VIÉS]: Viés cognitivo da persona (na simulação)
[AGRESSIVIDADE]: Nível de agressividade da persona (na simulação)`;
                        setNewAssistant({...newAssistant, systemInstruction: newAssistant.systemInstruction + (newAssistant.systemInstruction ? '\n\n' : '') + placeholderInfo});
                      }}
                      title="Inserir placeholders"
                    >
                      {`{ }`}
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex justify-between gap-3">
                <button
                  type="button"
                  className="px-4 py-2 border border-neutral-300 text-neutral-700 hover:bg-neutral-100 rounded-none font-medium"
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewAssistant({ name: '', description: '', systemInstruction: '' });
                  }}
                >
                  Cancelar
                </button>
                <div className="flex gap-2 flex-1">
                  <button
                    type="button"
                    className="flex-1 px-4 py-2 bg-neutral-800 text-white hover:bg-neutral-700 rounded-none font-medium"
                    onClick={handleCreateAssistant}
                  >
                    Criar Assistente
                  </button>
                  <button
                    type="button"
                    className="flex-1 px-4 py-2 bg-black text-white hover:bg-neutral-800 rounded-none font-medium"
                    onClick={handleGenerateWithAI}
                    disabled={isGenerating}
                  >
                    {isGenerating ? 'Gerando...' : 'Gerar com IA'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Default Assistants */}
        <div className="mb-8">
          <h3 className="font-bold mb-4 text-neutral-800 border-b border-neutral-200 pb-2">Prompts Padrão (Visualização)</h3>
          <div className="space-y-4">
            {assistants
              .filter(assistant => assistant.type === 'default')
              .map(assistant => (
                <div key={assistant.id} className="border border-neutral-200 rounded-none">
                  <div
                    className="p-4 cursor-pointer flex justify-between items-center"
                    onClick={() => toggleDefaultAssistant(assistant.id)}
                  >
                    <div>
                      <h4 className="font-bold text-neutral-800">{assistant.name}</h4>
                      <p className="text-sm text-neutral-600 mt-1">{assistant.description}</p>
                    </div>
                    <button
                      className="text-neutral-400 hover:text-black p-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyToClipboard(assistant.systemInstruction, assistant.id);
                      }}
                      title="Copiar instruções"
                    >
                      {copiedId === assistant.id ?
                        <Check className="w-4 h-4 text-green-500" /> :
                        <Copy className="w-4 h-4" />
                      }
                    </button>
                  </div>
                  {expandedDefaultAssistant === assistant.id && (
                    <div className="border-t border-neutral-200 p-4 bg-neutral-50">
                      <div className="p-3 bg-white rounded-none text-sm font-mono whitespace-pre-wrap border border-neutral-200">
                        {assistant.systemInstruction}
                      </div>
                    </div>
                  )}
                </div>
              ))
            }
          </div>
        </div>

        {/* Custom Assistants */}
        <div>
          <h3 className="font-bold mb-4 text-neutral-800 border-b border-neutral-200 pb-2">Seus Assistentes Personalizados</h3>
          {assistants.filter(assistant => assistant.type === 'custom').length === 0 ? (
            <div className="text-center py-8 text-neutral-500 border border-dashed border-neutral-300 rounded-none">
              <p>Nenhum assistente personalizado criado ainda.</p>
              <p className="mt-2">Crie seu primeiro assistente para personalizar o comportamento da IA.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {assistants
                .filter(assistant => assistant.type === 'custom')
                .map(assistant => (
                  <div key={assistant.id} className="border border-neutral-200 rounded-none p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-neutral-800">{assistant.name}</h4>
                        <p className="text-sm text-neutral-600 mt-1">{assistant.description}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="text-neutral-400 hover:text-red-600 p-1"
                          onClick={() => handleDeleteAssistant(assistant.id)}
                          title="Excluir assistente"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          className="text-neutral-400 hover:text-black p-1"
                          onClick={() => copyToClipboard(assistant.systemInstruction, assistant.id)}
                          title="Copiar instruções"
                        >
                          {copiedId === assistant.id ?
                            <Check className="w-4 h-4 text-green-500" /> :
                            <Copy className="w-4 h-4" />
                          }
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 p-3 bg-neutral-50 rounded-none text-sm font-mono whitespace-pre-wrap border border-neutral-100">
                      {assistant.systemInstruction}
                    </div>
                  </div>
                ))
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;