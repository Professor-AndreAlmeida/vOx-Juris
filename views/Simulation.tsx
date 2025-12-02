import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, Play, Scale, DollarSign, Cpu, Download, Mic, Volume2, History, Trash2, Clock, MessageSquare, User, Edit3 } from 'lucide-react';
import { Case, Persona, Message, Simulation as SimulationType } from '../types';
import * as db from '../services/db';
import * as geminiService from '../services/geminiService';
import * as exportService from '../services/exportService';
import * as assistantService from '../services/assistantService';
import Button from '../components/Button';
import { GenerateContentResponse } from '@google/genai';

interface Assistant {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
  type: 'custom' | 'default';
  createdAt: number;
  updatedAt: number;
}

const Simulation: React.FC = () => {
  // Setup State
  const [cases, setCases] = useState<Case[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [savedSimulations, setSavedSimulations] = useState<SimulationType[]>([]);
  const [assistants, setAssistants] = useState<Assistant[]>([]);

  // Selection State
  const [selectedCaseId, setSelectedCaseId] = useState('');
  const [selectedPersonaId, setSelectedPersonaId] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const [selectedAssistantId, setSelectedAssistantId] = useState<string | null>(null);
  
  // Chat/Session State
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [currentSimulationId, setCurrentSimulationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionCost, setSessionCost] = useState(0);
  const [isListening, setIsListening] = useState(false);
  
  // Refs and Cost Calculator
  const chatInstanceRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const costCalculatorRef = useRef<((usage: any) => any) | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadInitialData = async () => {
    setCases(await db.getCases());
    setPersonas(await db.getPersonas());
    setAssistants(await assistantService.getAssistants());
    loadSavedSimulations();
  };

  const loadSavedSimulations = async () => {
    const sims = await db.getSimulations();
    // Sort by lastUpdated desc
    setSavedSimulations(sims.sort((a, b) => b.lastUpdatedAt - a.lastUpdatedAt));
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  const startNewSimulation = async () => {
    if (!selectedCaseId || !selectedPersonaId) return;
    if (!geminiService.checkApiKey()) {
        alert("Configure a API Key primeiro.");
        return;
    }

    setIsTyping(true);
    setSessionCost(0);
    setMessages([]);

    try {
      const caseFiles = await db.getCaseFiles(selectedCaseId);
      const persona = personas.find(p => p.id === selectedPersonaId);
      const caseData = cases.find(c => c.id === selectedCaseId);

      if (!persona || !caseData) return;

      let chat, initialContext, calculateUsage;

      if (selectedAssistantId) {
        // Use custom assistant
        const selectedAssistant = assistants.find(a => a.id === selectedAssistantId);
        if (!selectedAssistant) {
            throw new Error("Assistente selecionado não encontrado");
        }

        const ai = geminiService.getAIClient();
        const caseContext = caseFiles.map(f => `--- ${f.fileName} ---\n${f.extractedText}`).join("\n\n");
        initialContext = `CONTEXTO DOS AUTOS (LEIA E AGUARDE O INÍCIO DA AUDIÊNCIA):\n\n${caseContext}`;

        // Prepare the custom instructions by replacing placeholders
        let customSystemInstruction = selectedAssistant.systemInstruction;
        customSystemInstruction = customSystemInstruction.replace('[NOME]', persona.name);
        customSystemInstruction = customSystemInstruction.replace('[ESTILO]', persona.style);
        customSystemInstruction = customSystemInstruction.replace('[VIÉS]', persona.bias);
        customSystemInstruction = customSystemInstruction.replace('[AGRESSIVIDADE]', persona.aggressiveness.toString());
        customSystemInstruction = customSystemInstruction.replace('[USER_NAME]', localStorage.getItem('VOX_JURIS_USER_NAME') || 'Advogado');
        customSystemInstruction = customSystemInstruction.replace('[CASE_CONTEXT]', caseFiles.map(f => `--- ${f.fileName} ---\n${f.extractedText}`).join("\n\n"));
        customSystemInstruction = customSystemInstruction.replace('[CASE_TITLE]', caseData.title);

        chat = ai.chats.create({
          model: selectedModel,
          config: {
            systemInstruction: customSystemInstruction,
          },
        });

        calculateUsage = (usage: any) => {
          const model = geminiService.AVAILABLE_MODELS.find(m => m.id === selectedModel);
          if (!model) return { totalCostUSD: 0 };
          return {
            totalCostUSD: ((usage.promptTokenCount || 0) / 1e6 * model.pricing.inputPer1M) +
                          ((usage.candidatesTokenCount || 0) / 1e6 * model.pricing.outputPer1M)
          };
        };
      } else {
        // Use default persona-based assistant
        const result = geminiService.createSimulationChat(persona, caseFiles, selectedModel);
        chat = result.chat;
        initialContext = result.initialContext;
        calculateUsage = result.calculateUsage;
      }

      chatInstanceRef.current = chat;
      costCalculatorRef.current = calculateUsage;

      // Prime the model
      const initResponse: GenerateContentResponse = await geminiService.retryWithBackoff(async () => {
        return await chat.sendMessage({ message: initialContext });
      });

      let initialCost = 0;
      if (initResponse.usageMetadata && costCalculatorRef.current) {
          const cost = costCalculatorRef.current(initResponse.usageMetadata);
          initialCost = cost.totalCostUSD;
      }

      const initialMessage: Message = {
        role: 'model',
        text: `*Sessão Iniciada*\nEu sou o(a) ${persona.name}. Estamos analisando o caso "${caseData.title}".\nUtilizando modelo: ${geminiService.AVAILABLE_MODELS.find(m => m.id === selectedModel)?.name}\n\nPode começar sua argumentação, Doutor(a).`,
        timestamp: Date.now()
      };

      const newSimId = crypto.randomUUID();
      const newSim: SimulationType = {
          id: newSimId,
          caseId: selectedCaseId,
          personaId: selectedPersonaId,
          modelId: selectedModel,
          messages: [initialMessage],
          startedAt: Date.now(),
          lastUpdatedAt: Date.now(),
          cost: initialCost
      };

      await db.saveSimulation(newSim);
      setCurrentSimulationId(newSimId);
      setMessages([initialMessage]);
      setSessionCost(initialCost);
      setIsSessionActive(true);

    } catch (e) {
      alert("Erro ao iniciar simulação: " + e);
    } finally {
      setIsTyping(false);
    }
  };

  const resumeSimulation = async (sim: SimulationType) => {
    if (!geminiService.checkApiKey()) {
        alert("Configure a API Key primeiro.");
        return;
    }

    // Set UI state to match simulation
    setSelectedCaseId(sim.caseId);
    setSelectedPersonaId(sim.personaId);
    setSelectedModel(sim.modelId);
    setMessages(sim.messages);
    setSessionCost(sim.cost);
    setCurrentSimulationId(sim.id);

    // Reconstruct Chat Context
    const caseFiles = await db.getCaseFiles(sim.caseId);
    const persona = await db.getPersonas().then(list => list.find(p => p.id === sim.personaId));

    if (!persona) {
        alert("Persona original não encontrada.");
        return;
    }

    // Initialize Gemini with history (passed via prompt engineering or message conversion if API supported full history injection easily)
    // Here we recreate the chat. The SDK allows history injection.
    // We need to convert our Message[] to Content[] format for the SDK history.
    // However, createSimulationChat primarily sets system instructions.
    // We will re-initialize and "replay" history if needed or just assume context is carried in UI.
    // For proper context, we need to pass history to createSimulationChat if we modified it to accept history,
    // OR just instantiate a new chat and rely on the fact that we are 'continuing' visually,
    // but the model might lose deep context if we don't inject history.

    // For this implementation, we will try to just start the chat engine.
    // Ideally, geminiService.createSimulationChat should accept history like createDocumentChat.
    // We have now modified createSimulationChat to accept history in the previous step (createDocumentChat),
    // so we will start a new chat instance with the history. The user will see the history, and the model will "remember"
    // the previous turns because we're passing them.

    // For resumed simulations, we also need to determine if it was using a custom assistant
    // In a real implementation, we'd need to save which assistant was used in the simulation
    // For now, we'll just recreate with the same persona
    const { chat, calculateUsage } = geminiService.createSimulationChat(persona, caseFiles, sim.modelId, sim.messages);
    chatInstanceRef.current = chat;
    costCalculatorRef.current = calculateUsage;

    // To ensure some context, we could send the last few messages as a summary,
    // but for now let's just activate the view.

    setIsSessionActive(true);
  };

  const handleDeleteSimulation = async (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      if(confirm("Tem certeza que deseja apagar o histórico desta audiência?")) {
          await db.deleteSimulation(id);
          loadSavedSimulations();
      }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || !chatInstanceRef.current) return;

    const userMsg: Message = { role: 'user', text: inputText, timestamp: Date.now() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputText('');
    setIsTyping(true);

    try {
      // Import retry function
      const result: GenerateContentResponse = await geminiService.retryWithBackoff(async () => {
        return await chatInstanceRef.current.sendMessage({ message: userMsg.text });
      });

      const modelMsg: Message = {
        role: 'model',
        text: result.text || "(Sem resposta)",
        timestamp: Date.now()
      };
      const finalMessages = [...newMessages, modelMsg];
      setMessages(finalMessages);

      // Calculate Cost
      let addedCost = 0;
      if (result.usageMetadata && costCalculatorRef.current) {
         const cost = costCalculatorRef.current(result.usageMetadata);
         addedCost = cost.totalCostUSD;
         setSessionCost(prev => prev + addedCost);
      }

      // Update Persistence
      if (currentSimulationId) {
          const updatedSim: SimulationType = {
              id: currentSimulationId,
              caseId: selectedCaseId,
              personaId: selectedPersonaId,
              modelId: selectedModel,
              messages: finalMessages,
              startedAt: savedSimulations.find(s => s.id === currentSimulationId)?.startedAt || Date.now(),
              lastUpdatedAt: Date.now(),
              cost: sessionCost + addedCost
          };
          await db.saveSimulation(updatedSim);
      }

    } catch (e) {
      console.error("Error sending message:", e);
      setMessages(prev => [...prev, { role: 'model', text: "[Erro na conexão com IA]", timestamp: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleMic = () => {
    if (!('webkitSpeechRecognition' in window)) {
        alert("Seu navegador não suporta reconhecimento de voz.");
        return;
    }
    if (isListening) return; 

    const SpeechRecognition = (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = false;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(prev => prev + " " + transcript);
    };
    recognition.start();
  };

  const speakText = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    window.speechSynthesis.speak(utterance);
  };

  const handleEndSession = async () => {
      // Just close view, data is already saved on each message
      setIsSessionActive(false);
      setCurrentSimulationId(null);
      setMessages([]);
      loadSavedSimulations(); // Refresh list
  };

  if (!isSessionActive) {
    return (
      <div className="flex flex-col h-full max-w-5xl mx-auto space-y-8 pb-10">
        <div className="text-center pt-8">
            <div className="bg-black text-white p-4 rounded-full inline-flex mb-6">
                <Scale className="w-10 h-10" />
            </div>
            <h2 className="text-4xl font-serif font-bold text-neutral-900">Arena de Simulação</h2>
            <p className="text-neutral-500 mt-3 text-lg font-light">Prepare o ambiente para a audiência simulada ou retome sessões anteriores.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* NEW SESSION */}
            <div className="bg-white p-8 rounded-lg shadow-xl border border-neutral-200 space-y-6">
                <h3 className="font-serif font-bold text-xl border-b border-neutral-100 pb-4 flex items-center gap-2">
                    <Play className="w-5 h-5 text-neutral-400" /> Nova Audiência
                </h3>
                
                <div>
                    <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-2">1. Selecione o Caso</label>
                    <div className="relative">
                        <select 
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded outline-none appearance-none focus:border-black transition-colors"
                            value={selectedCaseId}
                            onChange={e => setSelectedCaseId(e.target.value)}
                        >
                            <option value="">Selecione...</option>
                            {cases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    <div>
                        <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-2">2. Selecione a Persona</label>
                        <div className="relative">
                            <select 
                                className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded outline-none appearance-none focus:border-black transition-colors"
                                value={selectedPersonaId}
                                onChange={e => setSelectedPersonaId(e.target.value)}
                            >
                                <option value="">Selecione...</option>
                                {personas.map(p => {
                                    let typeDisplay = '';
                                    switch(p.type) {
                                        case 'JUDGE':
                                            typeDisplay = 'Juiz(a)';
                                            break;
                                        case 'PROSECUTOR':
                                            typeDisplay = 'Promotor(a)';
                                            break;
                                        case 'DEFENSE':
                                            typeDisplay = 'Defensor(a)';
                                            break;
                                        default:
                                            typeDisplay = p.type;
                                    }
                                    return <option key={p.id} value={p.id}>{p.name} ({typeDisplay})</option>;
                                })}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-2">3. Modelo de IA (Cérebro)</label>
                        <div className="relative">
                            <select
                                className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded outline-none appearance-none focus:border-black transition-colors"
                                value={selectedModel}
                                onChange={e => setSelectedModel(e.target.value)}
                            >
                                {geminiService.AVAILABLE_MODELS.map(m => (
                                    <option key={m.id} value={m.id}>
                                        {m.name} {m.id.includes('pro') ? '(Alto Custo: $$$)' : '(Baixo Custo: $)'}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Assistant Selection */}
                <div>
                    <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-2">4. Assistente Personalizado (Opcional)</label>
                    <div className="relative">
                        <select
                            className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded outline-none appearance-none focus:border-black transition-colors"
                            value={selectedAssistantId || ''}
                            onChange={(e) => setSelectedAssistantId(e.target.value || null)}
                        >
                            <option value="">Usar Persona Padrão</option>
                            {assistants
                              .filter(assistant => assistant.type === 'custom')
                              .map(assistant => (
                                <option key={assistant.id} value={assistant.id}>{assistant.name}</option>
                              ))
                            }
                        </select>
                    </div>
                    <p className="text-[10px] text-neutral-500 mt-1">
                        Selecione um assistente personalizado para substituir o comportamento padrão da persona
                    </p>
                </div>

                <Button
                    className="w-full py-5 text-base mt-4"
                    disabled={!selectedCaseId || !selectedPersonaId || isTyping}
                    loading={isTyping}
                    onClick={startNewSimulation}
                >
                    INICIAR NOVA SESSÃO
                </Button>
            </div>

            {/* HISTORY */}
            <div className="bg-neutral-50 p-8 rounded-lg border border-neutral-200 h-full flex flex-col">
                 <h3 className="font-serif font-bold text-xl border-b border-neutral-200 pb-4 flex items-center gap-2 mb-6">
                    <History className="w-5 h-5 text-neutral-400" /> Sessões Anteriores
                </h3>
                
                <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                    {savedSimulations.length === 0 && (
                        <div className="text-center text-neutral-400 py-10">
                            Nenhuma simulação salva.
                        </div>
                    )}
                    {savedSimulations.map(sim => {
                        const caseTitle = cases.find(c => c.id === sim.caseId)?.title || 'Caso Desconhecido';
                        const persona = personas.find(p => p.id === sim.personaId);
                        const personaName = persona?.name || 'Persona Desconhecida';
                        let personaTypeDisplay = '';

                        if (persona) {
                            switch(persona.type) {
                                case 'JUDGE':
                                    personaTypeDisplay = 'Juiz(a)';
                                    break;
                                case 'PROSECUTOR':
                                    personaTypeDisplay = 'Promotor(a)';
                                    break;
                                case 'DEFENSE':
                                    personaTypeDisplay = 'Defensor(a)';
                                    break;
                                default:
                                    personaTypeDisplay = persona.type;
                            }
                        }

                        return (
                            <div key={sim.id} className="bg-white p-4 border border-neutral-200 hover:border-black transition-all group cursor-pointer shadow-sm" onClick={() => resumeSimulation(sim)}>
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-sm text-neutral-900">{caseTitle}</h4>
                                    <button
                                        onClick={(e) => handleDeleteSimulation(e, sim.id)}
                                        className="text-neutral-300 hover:text-red-600 p-1"
                                        title="Apagar Sessão"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="text-xs text-neutral-500 mb-3 flex items-center gap-2">
                                    <User className="w-3 h-3" /> {personaName} <span className="text-neutral-400">({personaTypeDisplay})</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px] uppercase tracking-wider text-neutral-400 border-t border-neutral-100 pt-3">
                                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(sim.lastUpdatedAt).toLocaleDateString()}</span>
                                    <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {sim.messages.length} msgs</span>
                                    <span className="flex items-center gap-1 text-neutral-600 font-bold"><DollarSign className="w-3 h-3" /> {sim.cost.toFixed(4)}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden">
      {/* Chat Header */}
      <div className="bg-white border-b border-neutral-200 p-4 flex justify-between items-center z-10 shadow-sm">
        <div>
            <h3 className="font-bold text-neutral-900 flex items-center gap-3 text-lg font-serif">
                <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                </div>
                {(() => {
                    const persona = personas.find(p => p.id === selectedPersonaId);
                    if (!persona) return 'Persona';

                    let typeDisplay = '';
                    switch(persona.type) {
                        case 'JUDGE':
                            typeDisplay = 'Juiz(a)';
                            break;
                        case 'PROSECUTOR':
                            typeDisplay = 'Promotor(a)';
                            break;
                        case 'DEFENSE':
                            typeDisplay = 'Defensor(a)';
                            break;
                        default:
                            typeDisplay = persona.type;
                    }

                    return `${persona.name} (${typeDisplay})`;
                })()}
            </h3>
            <div className="flex items-center gap-2 mt-1 pl-11">
                <span className="text-xs text-neutral-400 block uppercase tracking-wider">
                    Caso: {cases.find(c => c.id === selectedCaseId)?.title}
                </span>
                <span className="text-[10px] bg-neutral-100 px-2 py-0.5 rounded text-neutral-600 border border-neutral-200 font-mono flex items-center gap-1">
                    <Cpu className="w-3 h-3" />
                    {geminiService.AVAILABLE_MODELS.find(m => m.id === selectedModel)?.name}
                </span>
            </div>
        </div>
        <div className="flex items-center gap-4">
             <div className="hidden md:flex flex-col items-end mr-4 border-r border-neutral-200 pr-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Custo da Sessão</span>
                <span className="text-sm font-mono font-bold flex items-center text-neutral-800">
                    <DollarSign className="w-3 h-3 mr-0.5" />
                    {sessionCost.toFixed(5)}
                </span>
            </div>
            <Button variant="secondary" size="sm" onClick={handleEndSession}>Salvar e Sair</Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-neutral-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-5 shadow-sm group relative ${
                msg.role === 'user' 
                ? 'bg-black text-white rounded-br-sm' 
                : 'bg-white text-neutral-800 border border-neutral-200 rounded-bl-sm'
            }`}>
              <p className="whitespace-pre-wrap text-sm leading-7 font-normal">{msg.text}</p>
              {msg.role === 'model' && (
                  <button 
                    onClick={() => speakText(msg.text)}
                    className="absolute -right-8 top-2 text-neutral-300 hover:text-black opacity-0 group-hover:opacity-100 transition-all"
                    title="Ouvir"
                  >
                      <Volume2 className="w-4 h-4" />
                  </button>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
           <div className="flex justify-start">
             <div className="bg-white p-4 rounded-2xl rounded-bl-sm border border-neutral-200 shadow-sm">
                <div className="flex space-x-2">
                    <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce delay-75"></div>
                    <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce delay-150"></div>
                </div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-neutral-200">
        <form 
            onSubmit={(e) => { e.preventDefault(); sendMessage(); }} 
            className="flex gap-3 items-end"
        >
             <div className="flex flex-col gap-2">
                 <Button type="button" variant="secondary" onClick={toggleMic} className={`w-10 px-0 h-10 flex items-center justify-center ${isListening ? 'bg-red-50 border-red-500 text-red-500' : ''}`}>
                    <Mic className={`w-4 h-4 ${isListening ? 'animate-pulse' : ''}`} />
                </Button>
                 <Button type="button" variant="ghost" onClick={() => exportService.generateChatPDF(messages, "Simulação", "Transcrição de Audiência")} className="w-10 px-0 h-10 flex items-center justify-center" title="Baixar Transcrição">
                    <Download className="w-4 h-4" />
                </Button>
            </div>
            <input 
                autoFocus
                type="text"
                className="flex-1 p-4 bg-neutral-50 border border-neutral-200 rounded-lg focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                placeholder="Digite sua argumentação..."
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                disabled={isTyping}
            />
            <Button type="submit" disabled={!inputText.trim() || isTyping} className="px-6 h-14">
                <Send className="w-5 h-5" />
            </Button>
        </form>
      </div>
    </div>
  );
};

export default Simulation;