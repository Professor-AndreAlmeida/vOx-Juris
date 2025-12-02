import React, { useEffect, useState, useRef } from 'react';
import { ArrowLeft, Upload, FileText, Trash2, Zap, AlertTriangle, CheckCircle, Lightbulb, ShieldAlert, Cpu, MessageSquare, Send, DollarSign, Bot, Download, Mic, FileImage, Edit3 } from 'lucide-react';
import { Case, CaseFile, AIAnalysis, Message } from '../types';
import * as db from '../services/db';
import * as pdfService from '../services/pdfService';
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

interface CaseDetailsProps {
  caseId: string;
  onBack: () => void;
}

const CaseDetails: React.FC<CaseDetailsProps> = ({ caseId, onBack }) => {
  const [currentCase, setCurrentCase] = useState<Case | null>(null);
  const [files, setFiles] = useState<CaseFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash');
  
  // Tabs State
  const [activeTab, setActiveTab] = useState<'analysis' | 'chat'>('analysis');

  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);

  // Chat State
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);
  const [chatInstance, setChatInstance] = useState<any>(null);
  const [chatCost, setChatCost] = useState(0);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const [isListening, setIsListening] = useState(false);
  const [assistants, setAssistants] = useState<Assistant[]>([]);
  const [selectedAssistantId, setSelectedAssistantId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
    loadAssistants();
  }, [caseId]);

  useEffect(() => {
    if (activeTab === 'chat' && chatBottomRef.current) {
        chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, activeTab]);

  const loadAssistants = async () => {
    const loadedAssistants = await assistantService.getAssistants();
    setAssistants(loadedAssistants);
  };

  const loadData = async () => {
    const cases = await db.getCases();
    const found = cases.find(c => c.id === caseId);
    if (found) setCurrentCase(found);
    
    const caseFiles = await db.getCaseFiles(caseId);
    setFiles(caseFiles);

    // Load Chat History
    const history = await db.getCaseChat(caseId);
    setChatMessages(history);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setIsUploading(true);
    const uploadedFiles = Array.from(e.target.files);

    try {
      for (const file of uploadedFiles) {
        const text = await pdfService.processFile(file);

        const newFile: CaseFile = {
          id: crypto.randomUUID(),
          caseId,
          fileName: file.name,
          extractedText: text,
          uploadDate: Date.now()
        };

        await db.saveFile(newFile);
      }
      await loadData();
      // We do NOT clear chat history on upload anymore, but context in instance needs refresh
      setChatInstance(null); 
    } catch (err) {
      alert("Erro ao processar arquivo: " + err);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteFile = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Tem certeza que deseja remover este arquivo dos autos? Esta ação não pode ser desfeita.")) {
        await db.deleteFile(id);
        await loadData();
        setChatInstance(null); // Reset chat context as files changed
    }
  };

  const runAnalysis = async () => {
    if (!geminiService.checkApiKey()) {
      alert("Configure sua API Key primeiro nas Configurações.");
      return;
    }
    if (files.length === 0) {
      alert("Adicione arquivos antes de analisar.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const result = await geminiService.analyzeCaseWithGemini(
        files, 
        currentCase?.title || "Caso",
        selectedModel
      );
      setAnalysis(result);
    } catch (err) {
      alert("Erro na análise: " + err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const initChat = async () => {
    if (!geminiService.checkApiKey()) {
        alert("Configure API Key.");
        return null;
    }

    // Use default behavior if no custom assistant is selected
    if (!selectedAssistantId) {
        // Pass existing messages as history
        const { chat, initialContext, calculateUsage } = geminiService.createDocumentChat(files, selectedModel, chatMessages);

        try {
            // If chat is empty, we must prime it with the documents.
            // If chat has history, we don't need to send the documents again as a message,
            // BUT the API needs context. Since 'history' param in Gemini API handles past turns,
            // we might need to re-inject context if the session is fresh but history is old.
            // However, standard practice is: if history exists, assume model knows.
            // To be safe, if history is empty, send context.

            if (chatMessages.length === 0) {
                const response: GenerateContentResponse = await geminiService.retryWithBackoff(async () => {
                  return await chat.sendMessage({ message: initialContext });
                });
                if (response.usageMetadata) {
                    const cost = calculateUsage(response.usageMetadata);
                    setChatCost(c => c + cost.totalCostUSD);
                }
            }

            return { chat, calculateUsage };
        } catch (e) {
            console.error("Error priming chat", e);
            return null;
        }
    } else {
        // Use custom assistant
        const selectedAssistant = assistants.find(a => a.id === selectedAssistantId);
        if (!selectedAssistant) {
            console.error("Selected assistant not found");
            return null;
        }

        const ai = geminiService.getAIClient();
        const caseContext = files.map(f => `--- ARQUIVO: ${f.fileName} ---\n${f.extractedText}`).join("\n\n");

        // Prepare the custom instructions by replacing placeholders
        let systemInstruction = selectedAssistant.systemInstruction;

        // Replace placeholders with actual values
        systemInstruction = systemInstruction.replace('[CASE_CONTEXT]', caseContext);
        systemInstruction = systemInstruction.replace('[USER_NAME]', localStorage.getItem('VOX_JURIS_USER_NAME') || 'Advogado');
        systemInstruction = systemInstruction.replace('[CASE_TITLE]', currentCase?.title || 'Caso Atual');

        // The context will be passed directly to the chat initialization
        const contextForChat = `ESTES SÃO OS DOCUMENTOS DO PROCESSO PARA ANÁLISE:\n\n${caseContext}`;

        // Convert Message[] to Google's Content format
        const formattedHistory: any[] = chatMessages.map(msg => ({
          role: msg.role === 'model' ? 'model' : 'user',
          parts: [{ text: msg.text }]
        }));

        const chat = ai.chats.create({
          model: selectedModel,
          config: {
            systemInstruction: systemInstruction,
          },
          history: formattedHistory
        });

        // We need to inject the context differently when using custom system instructions
        // because the initialContext from createDocumentChat won't be used

        const calculateUsage = (usage: any) => {
            const model = geminiService.AVAILABLE_MODELS.find(m => m.id === selectedModel);
            if (!model) return { totalCostUSD: 0 };
            return {
                totalCostUSD: ((usage.promptTokenCount || 0) / 1e6 * model.pricing.inputPer1M) +
                              ((usage.candidatesTokenCount || 0) / 1e6 * model.pricing.outputPer1M)
            };
        };

        try {
            // Prime the model with the context
            if (chatMessages.length === 0) {
                const response: GenerateContentResponse = await geminiService.retryWithBackoff(async () => {
                  return await chat.sendMessage({ message: contextForChat });
                });
                if (response.usageMetadata) {
                    const cost = calculateUsage(response.usageMetadata);
                    setChatCost(c => c + cost.totalCostUSD);
                }
            }

            return { chat, calculateUsage };
        } catch (e) {
            console.error("Error priming chat with custom assistant", e);
            return null;
        }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    if (files.length === 0) {
        alert("Adicione arquivos primeiro.");
        return;
    }

    const userMsg: Message = { role: 'user', text: chatInput, timestamp: Date.now() };
    
    // Optimistic Update
    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setChatInput('');
    setIsChatTyping(true);

    // Save user message immediately
    await db.saveCaseChat(caseId, updatedMessages);

    try {
        let instance = chatInstance;
        let calcUsage = null;
        
        if (!instance) {
            const init = await initChat();
            if (init) {
                instance = init.chat;
                calcUsage = init.calculateUsage;
                setChatInstance(instance);
            } else {
                throw new Error("Falha ao iniciar chat");
            }
        } else {
             calcUsage = (usage: any) => {
                 const model = geminiService.AVAILABLE_MODELS.find(m => m.id === selectedModel);
                 if (!model) return { totalCostUSD: 0 };
                 return {
                     totalCostUSD: ((usage.promptTokenCount || 0) / 1e6 * model.pricing.inputPer1M) + 
                                   ((usage.candidatesTokenCount || 0) / 1e6 * model.pricing.outputPer1M)
                 };
            }
        }

        const response: GenerateContentResponse = await geminiService.retryWithBackoff(async () => {
          return await instance.sendMessage({ message: userMsg.text });
        });

        const aiMsg: Message = {
            role: 'model',
            text: response.text || "Sem resposta.",
            timestamp: Date.now()
        };

        const finalMessages = [...updatedMessages, aiMsg];
        setChatMessages(finalMessages);
        await db.saveCaseChat(caseId, finalMessages);

        if (response.usageMetadata && calcUsage) {
            const usage = calcUsage(response.usageMetadata);
            setChatCost(prev => prev + usage.totalCostUSD);
        }

    } catch (error) {
        const errorMsg: Message = { role: 'model', text: "Erro ao processar mensagem.", timestamp: Date.now() };
        const errorMessages = [...updatedMessages, errorMsg];
        setChatMessages(errorMessages);
        await db.saveCaseChat(caseId, errorMessages);
    } finally {
        setIsChatTyping(false);
    }
  };

  const handleClearHistory = async () => {
      if(confirm("Deseja apagar todo o histórico de conversa deste caso?")) {
          setChatMessages([]);
          setChatInstance(null);
          await db.saveCaseChat(caseId, []);
      }
  };

  // Web Speech API for Mic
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
        setChatInput(prev => prev + " " + transcript);
    };
    recognition.start();
  };

  if (!currentCase) return <div className="p-8 text-center">Carregando...</div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto h-[calc(100vh-6rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-neutral-200 pb-4 shrink-0">
        <Button variant="secondary" size="sm" onClick={onBack} className="rounded-full w-8 h-8 p-0 flex items-center justify-center border-black">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
           <h1 className="text-2xl font-serif font-bold text-neutral-900">{currentCase.title}</h1>
           <p className="text-neutral-500 text-sm flex items-center gap-2">
             <span className="w-2 h-2 bg-black rounded-full"></span>
             {currentCase.clientName}
           </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-hidden">
        {/* Files Column (Left) */}
        <div className="lg:col-span-1 flex flex-col overflow-hidden border border-neutral-300 bg-white">
            <div className="p-4 bg-neutral-100 border-b border-neutral-200 flex justify-between items-center">
                <h2 className="font-bold text-neutral-800 uppercase text-xs tracking-wider">Autos do Processo</h2>
                <div className="flex gap-2">
                     <Button size="sm" onClick={() => fileInputRef.current?.click()} loading={isUploading} variant="secondary" className="h-7 text-xs">
                        <Upload className="w-3 h-3 mr-1" /> Anexar
                    </Button>
                     <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.txt,.jpg,.jpeg,.png" multiple onChange={handleFileUpload} />
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {files.map(f => (
                    <div key={f.id} className="group flex items-start justify-between p-3 bg-neutral-50 border border-neutral-200 text-sm hover:border-black transition-colors">
                        <div className="flex items-start gap-3 overflow-hidden">
                            {f.fileName.endsWith('.pdf') ? <FileText className="w-4 h-4 mt-0.5 text-neutral-500" /> : <FileImage className="w-4 h-4 mt-0.5 text-neutral-500" />}
                            <div className="min-w-0">
                                <span className="block truncate font-medium text-neutral-800" title={f.fileName}>{f.fileName}</span>
                                <span className="text-[10px] text-neutral-400 block mt-1 uppercase tracking-wider">
                                    {f.extractedText.length > 0 ? `${(f.extractedText.length / 1000).toFixed(1)} KB TEXTO` : 'VAZIO'}
                                </span>
                            </div>
                        </div>
                        <button 
                            onClick={(e) => handleDeleteFile(e, f.id)}
                            className="ml-2 text-neutral-300 hover:text-red-600 transition-colors p-1"
                            title="Excluir Arquivo"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
                {files.length === 0 && <div className="text-center text-neutral-400 text-xs py-8">Nenhum arquivo anexado.</div>}
            </div>
             <div className="p-2 bg-neutral-100 text-[10px] text-neutral-500 text-center border-t border-neutral-200">
                Suporta PDF, TXT e Imagens (OCR)
            </div>
        </div>

        {/* Intelligence Column (Right) - Tabbed */}
        <div className="lg:col-span-2 flex flex-col border border-neutral-300 bg-white shadow-sm overflow-hidden">
            {/* Model Selector & Tabs */}
            <div className="flex flex-col border-b border-neutral-200 bg-neutral-50">
                <div className="p-3 border-b border-neutral-200 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Modelo de IA:</span>
                        <div className="relative">
                            <select 
                                className="bg-transparent text-xs font-bold text-black outline-none appearance-none pr-4 cursor-pointer hover:underline"
                                value={selectedModel}
                                onChange={(e) => {
                                    setSelectedModel(e.target.value);
                                    setChatInstance(null); // Reset chat on model change
                                    setChatMessages([]);
                                }}
                            >
                                {geminiService.AVAILABLE_MODELS.map(model => (
                                    <option key={model.id} value={model.id}>
                                        {model.name} {model.id.includes('pro') ? '($$$)' : '($)'}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
                
                <div className="flex">
                    <button 
                        onClick={() => setActiveTab('analysis')}
                        className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                            activeTab === 'analysis' 
                            ? 'bg-white border-b-2 border-black text-black' 
                            : 'bg-neutral-100 text-neutral-400 hover:text-black hover:bg-neutral-200'
                        }`}
                    >
                        <Zap className="w-4 h-4" /> Análise Estratégica
                    </button>
                    <button 
                        onClick={() => setActiveTab('chat')}
                        className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                            activeTab === 'chat' 
                            ? 'bg-white border-b-2 border-black text-black' 
                            : 'bg-neutral-100 text-neutral-400 hover:text-black hover:bg-neutral-200'
                        }`}
                    >
                        <MessageSquare className="w-4 h-4" /> Chat com Autos
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto relative">
                {/* TAB: ANALYSIS */}
                {activeTab === 'analysis' && (
                    <div className="p-6 space-y-6">
                        <div className="flex justify-center gap-2">
                            <Button onClick={runAnalysis} loading={isAnalyzing} disabled={files.length === 0} className="w-full md:w-auto">
                                {analysis ? 'Regerar Análise' : 'Gerar Análise Jurídica'}
                            </Button>
                            {analysis && (
                                <Button variant="secondary" onClick={() => exportService.generateAnalysisPDF(analysis, currentCase.title)}>
                                    <Download className="w-4 h-4 mr-2" /> PDF
                                </Button>
                            )}
                        </div>

                        {!analysis && !isAnalyzing && (
                            <div className="text-center py-10 text-neutral-400 flex flex-col items-center">
                                <Lightbulb className="w-10 h-10 mb-4 opacity-20 text-black" />
                                <p className="max-w-xs mx-auto text-sm">A IA analisará todos os documentos anexados e apontará estratégias.</p>
                            </div>
                        )}

                        {analysis && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <div className="grid grid-cols-1 gap-4">
                                    <AnalysisCard title="Pontos Fortes" icon={CheckCircle} items={analysis.strengths} />
                                    <AnalysisCard title="Pontos Fracos" icon={AlertTriangle} items={analysis.weaknesses} />
                                    <AnalysisCard title="Riscos" icon={ShieldAlert} items={analysis.risks} />
                                    <AnalysisCard title="Sugestões" icon={Lightbulb} items={analysis.suggestions} />
                                </div>
                                
                                {analysis.cost && (
                                    <div className="border-t border-neutral-200 pt-4 flex justify-end items-center text-xs text-neutral-500 font-mono">
                                        <Cpu className="w-3 h-3 mr-2" />
                                        <span>Custo Est.: <span className="text-black font-bold">${analysis.cost.totalCostUSD.toFixed(5)}</span></span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB: CHAT */}
                {activeTab === 'chat' && (
                    <div className="flex flex-col h-full">
                         <div className="p-2 border-b border-neutral-100 flex justify-between">
                            <div className="flex gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1">
                                    <Edit3 className="w-3 h-3" /> Assistente:
                                </span>
                                <select
                                    className="text-[10px] font-medium bg-transparent border-none focus:outline-none focus:ring-0 p-0"
                                    value={selectedAssistantId || ''}
                                    onChange={(e) => setSelectedAssistantId(e.target.value || null)}
                                >
                                    <option value="">Padrão (Documentos)</option>
                                    {assistants
                                      .filter(assistant => assistant.type === 'custom')
                                      .map(assistant => (
                                        <option key={assistant.id} value={assistant.id}>{assistant.name}</option>
                                      ))
                                    }
                                </select>
                            </div>
                            <button onClick={handleClearHistory} className="text-[10px] text-neutral-400 hover:text-red-600 flex items-center gap-1 uppercase tracking-wider transition-colors" title="Limpar Histórico">
                                <Trash2 className="w-3 h-3" /> Limpar Memória
                            </button>
                        </div>
                        <div className="flex-1 p-4 space-y-4 overflow-y-auto bg-neutral-50">
                            {chatMessages.length === 0 && (
                                <div className="text-center py-10 text-neutral-400">
                                    <Bot className="w-10 h-10 mx-auto mb-3 opacity-20 text-black" />
                                    <p className="text-sm">Faça perguntas sobre os documentos.</p>
                                    <p className="text-xs mt-1">Ex: "Qual a data do contrato?", "Há contradições?"</p>
                                </div>
                            )}
                            {chatMessages.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] rounded-lg p-3 text-sm leading-relaxed shadow-sm ${
                                        msg.role === 'user' 
                                        ? 'bg-black text-white' 
                                        : 'bg-white text-neutral-800 border border-neutral-200'
                                    }`}>
                                        <p className="whitespace-pre-wrap">{msg.text}</p>
                                    </div>
                                </div>
                            ))}
                            {isChatTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white p-3 rounded-lg border border-neutral-200">
                                        <div className="flex space-x-1">
                                            <div className="w-1.5 h-1.5 bg-neutral-300 rounded-full animate-bounce"></div>
                                            <div className="w-1.5 h-1.5 bg-neutral-300 rounded-full animate-bounce delay-75"></div>
                                            <div className="w-1.5 h-1.5 bg-neutral-300 rounded-full animate-bounce delay-150"></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={chatBottomRef} />
                        </div>
                        
                        <div className="p-3 bg-white border-t border-neutral-200">
                             <form onSubmit={handleSendMessage} className="flex gap-2">
                                <Button type="button" variant="secondary" onClick={toggleMic} className={`w-10 px-0 flex items-center justify-center ${isListening ? 'bg-red-50 border-red-500 text-red-500' : ''}`}>
                                    <Mic className={`w-4 h-4 ${isListening ? 'animate-pulse' : ''}`} />
                                </Button>
                                <input 
                                    className="flex-1 p-2 text-sm bg-neutral-50 border border-neutral-200 focus:border-black outline-none transition-colors"
                                    placeholder="Pergunte aos autos..."
                                    value={chatInput}
                                    onChange={e => setChatInput(e.target.value)}
                                    disabled={isChatTyping}
                                />
                                <Button size="sm" type="submit" disabled={!chatInput.trim() || isChatTyping} className="w-10 px-0 flex items-center justify-center">
                                    <Send className="w-4 h-4" />
                                </Button>
                            </form>
                            <div className="mt-2 flex justify-between items-center text-[10px] text-neutral-400 font-mono">
                                <div>
                                    {chatMessages.length > 0 && (
                                        <button onClick={() => exportService.generateChatPDF(chatMessages, currentCase.title, "Chat com Autos")} className="hover:text-black flex items-center gap-1">
                                            <Download className="w-3 h-3" /> Exportar Chat
                                        </button>
                                    )}
                                </div>
                                {chatCost > 0 && (
                                    <div className="flex items-center">
                                        <DollarSign className="w-3 h-3 mr-0.5" /> {chatCost.toFixed(5)}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

const AnalysisCard = ({ title, icon: Icon, items }: any) => (
    <div className="bg-neutral-50 p-4 border border-neutral-200 hover:border-black transition-colors">
        <h3 className="font-bold mb-3 flex items-center gap-2 text-neutral-900 border-b border-neutral-200 pb-2 text-sm">
            <Icon className="w-4 h-4 text-black" /> {title}
        </h3>
        <ul className="list-disc list-outside ml-4 space-y-1 text-sm text-neutral-700 leading-relaxed">
            {items.map((item: string, i: number) => (
                <li key={i}><span className="text-neutral-900">{item}</span></li>
            ))}
        </ul>
    </div>
);

export default CaseDetails;