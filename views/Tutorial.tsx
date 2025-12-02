import React from 'react';
import { Database, ShieldCheck, Briefcase, FileText, Upload, Cpu, Gavel, Play, Mic, DollarSign, Download, Lock, Edit3 } from 'lucide-react';

const Tutorial: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto pb-20">
      {/* Header */}
      <div className="mb-12 border-b border-black pb-8">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-neutral-900 mb-4">Codex vOx Juris</h1>
        <p className="text-xl text-neutral-600 font-light max-w-2xl leading-relaxed">
          Manual operacional do sistema de inteligência jurídica Local-First. 
          Entenda a arquitetura, os fluxos de trabalho e como dominar a IA.
        </p>
      </div>

      <div className="space-y-16">
        
        {/* Section 1: Philosophy */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4">
                <h2 className="text-2xl font-serif font-bold flex items-center gap-2 mb-4">
                    <ShieldCheck className="w-6 h-6" /> Arquitetura
                </h2>
                <p className="text-sm text-neutral-500 uppercase tracking-wider font-bold">Privacidade & Soberania</p>
            </div>
            <div className="md:col-span-8 space-y-6 text-neutral-800 leading-relaxed">
                <p>
                    O <strong>vOx Juris</strong> foi construído sobre uma filosofia radical de privacidade chamada <strong>Local-First</strong>. 
                    Ao contrário de softwares jurídicos tradicionais (SaaS), nós não possuímos servidores que armazenam seus processos.
                </p>
                <div className="bg-white p-6 border border-neutral-300 shadow-sm">
                    <h3 className="font-bold flex items-center gap-2 mb-3"><Database className="w-4 h-4"/> IndexedDB Nativo</h3>
                    <p className="text-sm text-neutral-600">
                        Todos os casos, arquivos, personas e históricos de chat são salvos em um banco de dados criptografado 
                        <strong> dentro do seu próprio navegador</strong>. Se você desconectar a internet, o sistema continua funcionando (exceto a IA).
                        Seus dados nunca saem da sua máquina, exceto quando enviados diretamente para a API do Google para processamento.
                    </p>
                </div>
            </div>
        </section>

        <hr className="border-neutral-200" />

        {/* Section 2: The Office */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4">
                <h2 className="text-2xl font-serif font-bold flex items-center gap-2 mb-4">
                    <Briefcase className="w-6 h-6" /> O Escritório
                </h2>
                <p className="text-sm text-neutral-500 uppercase tracking-wider font-bold">Gestão Processual</p>
            </div>
            <div className="md:col-span-8 space-y-6 text-neutral-800 leading-relaxed">
                <p>
                    O módulo "Escritório" é o coração da organização. Aqui você cria pastas para cada Processo ou Caso.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-neutral-50 p-5 border border-neutral-200">
                        <div className="flex items-center gap-2 font-bold mb-2"><Upload className="w-4 h-4"/> Ingestão de Dados</div>
                        <p className="text-sm">
                            Suportamos arquivos <strong>PDF, TXT e Imagens</strong>. O sistema extrai automaticamente o texto.
                            Não salvamos o arquivo original pesado, apenas a essência textual, garantindo leveza.
                        </p>
                    </div>
                    <div className="bg-neutral-50 p-5 border border-neutral-200">
                        <div className="flex items-center gap-2 font-bold mb-2"><FileText className="w-4 h-4"/> OCR Automático</div>
                        <p className="text-sm">
                            Se você fizer upload de uma foto de um contrato ou um PDF escaneado, o motor <strong>Tesseract.js</strong> 
                            entra em ação para ler o texto contido na imagem.
                        </p>
                    </div>
                </div>
            </div>
        </section>

        <hr className="border-neutral-200" />

        {/* Section 3: Intelligence */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4">
                <h2 className="text-2xl font-serif font-bold flex items-center gap-2 mb-4">
                    <Cpu className="w-6 h-6" /> Inteligência
                </h2>
                <p className="text-sm text-neutral-500 uppercase tracking-wider font-bold">Análise & Q&A</p>
            </div>
            <div className="md:col-span-8 space-y-6 text-neutral-800 leading-relaxed">
                <p>
                    Dentro de cada caso, você tem acesso a duas ferramentas poderosas na coluna da direita.
                </p>
                <ul className="space-y-4">
                    <li className="flex gap-4">
                        <div className="mt-1 bg-black text-white w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0">1</div>
                        <div>
                            <h4 className="font-bold">Análise Estratégica</h4>
                            <p className="text-sm text-neutral-600 mt-1">
                                Uma visão estática "Helicóptero". A IA lê todos os autos e gera um relatório com: 
                                Pontos Fortes, Pontos Fracos, Riscos e Sugestões. Você pode baixar isso em PDF.
                            </p>
                        </div>
                    </li>
                    <li className="flex gap-4">
                        <div className="mt-1 bg-black text-white w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0">2</div>
                        <div>
                            <h4 className="font-bold">Chat com os Autos</h4>
                            <p className="text-sm text-neutral-600 mt-1">
                                Uma conversa dinâmica. Pergunte "Qual a data da prescrição?" ou "Há contradições no depoimento X?".
                                <br/><span className="text-xs font-mono bg-neutral-100 p-1 mt-1 inline-block">Persistência: O histórico deste chat fica salvo para sempre.</span>
                            </p>
                        </div>
                    </li>
                </ul>
            </div>
        </section>

        <hr className="border-neutral-200" />

        {/* Section 4: The Court */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4">
                <h2 className="text-2xl font-serif font-bold flex items-center gap-2 mb-4">
                    <Gavel className="w-6 h-6" /> O Tribunal
                </h2>
                <p className="text-sm text-neutral-500 uppercase tracking-wider font-bold">Engenharia de Personas</p>
            </div>
            <div className="md:col-span-8 space-y-6 text-neutral-800 leading-relaxed">
                <p>
                    A "Câmara de Personas" permite criar Gêmeos Digitais de magistrados ou opositores.
                    Isso altera profundamente como a IA responde na simulação.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-neutral-200 p-4 bg-white hover:border-black transition-colors">
                        <span className="text-xs font-bold uppercase block mb-2">Estilo</span>
                        <p className="text-sm">Define a escola jurídica (Ex: Garantista, Punitivista, Textualista).</p>
                    </div>
                    <div className="border border-neutral-200 p-4 bg-white hover:border-black transition-colors">
                        <span className="text-xs font-bold uppercase block mb-2">Viés</span>
                        <p className="text-sm">Define preconceitos cognitivos (Ex: "Foca em datas", "Não gosta de teses longas").</p>
                    </div>
                    <div className="border border-neutral-200 p-4 bg-white hover:border-black transition-colors">
                        <span className="text-xs font-bold uppercase block mb-2">Agressividade</span>
                        <p className="text-sm">De 1 a 10. Define o quão combativo ou interrompedor a IA será.</p>
                    </div>
                </div>
            </div>
        </section>

        <hr className="border-neutral-200" />

        {/* Section 5: The Arena */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4">
                <h2 className="text-2xl font-serif font-bold flex items-center gap-2 mb-4">
                    <Play className="w-6 h-6" /> A Arena
                </h2>
                <p className="text-sm text-neutral-500 uppercase tracking-wider font-bold">Simulação de Combate</p>
            </div>
            <div className="md:col-span-8 space-y-6 text-neutral-800 leading-relaxed">
                <p>
                    Onde tudo se conecta. Você escolhe um <strong>Caso</strong>, invoca uma <strong>Persona</strong> e seleciona um <strong>Modelo de IA</strong>.
                </p>
                
                <div className="space-y-4">
                    <div className="flex items-start gap-3">
                        <Mic className="w-5 h-5 mt-1"/>
                        <div>
                            <h4 className="font-bold">Input de Voz</h4>
                            <p className="text-sm text-neutral-600">Treine sua oratória falando diretamente com o microfone. A IA transcreve e responde.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <DollarSign className="w-5 h-5 mt-1"/>
                        <div>
                            <h4 className="font-bold">Custos Transparentes</h4>
                            <p className="text-sm text-neutral-600">
                                Monitoramos cada token. Você vê o custo da sessão em tempo real ($ USD).
                                <br/> Use o modelo <strong>Flash</strong> para treinos rápidos e o <strong>Pro</strong> para raciocínios complexos.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <Download className="w-5 h-5 mt-1"/>
                        <div>
                            <h4 className="font-bold">Transcrição Forense</h4>
                            <p className="text-sm text-neutral-600">Ao fim da audiência, baixe o PDF completo do diálogo para estudar seus erros e acertos.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <Gavel className="w-5 h-5 mt-1"/>
                        <div>
                            <h4 className="font-bold">Assistentes Personalizados</h4>
                            <p className="text-sm text-neutral-600">
                                Você pode criar assistentes personalizados com instruções específicas para diferentes áreas do direito.
                                Na tela de simulação, selecione um assistente personalizado para substituir o comportamento padrão da persona.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-neutral-900 text-white p-4 rounded-lg mt-4 flex items-center gap-3">
                    <Lock className="w-5 h-5 text-neutral-400" />
                    <p className="text-xs font-mono">
                        DICA PRO: Suas simulações agora são salvas automaticamente. Você pode fechar o navegador e continuar a audiência depois.
                    </p>
                </div>
            </div>
        </section>

        <hr className="border-neutral-200" />

        {/* Section 6: Advanced Settings */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4">
                <h2 className="text-2xl font-serif font-bold flex items-center gap-2 mb-4">
                    <ShieldCheck className="w-6 h-6" /> Configurações Avançadas
                </h2>
                <p className="text-sm text-neutral-500 uppercase tracking-wider font-bold">Personalização de IA</p>
            </div>
            <div className="md:col-span-8 space-y-6 text-neutral-800 leading-relaxed">
                <p>
                    Na seção de <strong>Configurações</strong>, você pode gerenciar seus assistentes jurídicos personalizados.
                </p>

                <div className="space-y-4">
                    <div className="flex items-start gap-3">
                        <Edit3 className="w-5 h-5 mt-1"/>
                        <div>
                            <h4 className="font-bold">Criação de Assistentes</h4>
                            <p className="text-sm text-neutral-600">
                                Crie assistentes com instruções específicas para diferentes áreas do direito (penal, civil, trabalhista, etc.).
                                Use placeholders como <code className="bg-neutral-100 px-1 rounded">[USER_NAME]</code>, <code className="bg-neutral-100 px-1 rounded">[CASE_CONTEXT]</code>,
                                <code className="bg-neutral-100 px-1 rounded">[CASE_TITLE]</code> que serão substituídos dinamicamente.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <FileText className="w-5 h-5 mt-1"/>
                        <div>
                            <h4 className="font-bold">Visualização de Prompts Padrão</h4>
                            <p className="text-sm text-neutral-600">
                                Acesse e visualize os prompts padrão do sistema em modo recolhido. Clique em cada assistente para ver seu conteúdo.
                                Isso permite entender como o sistema funciona internamente e criar assistentes mais eficazes.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

      </div>
    </div>
  );
};

export default Tutorial;