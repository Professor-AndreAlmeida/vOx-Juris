import React from 'react';
import { Shield, Database, Key, ArrowRight, Github, Scale, Cpu, Zap, Code2, Globe } from 'lucide-react';

interface HomeProps {
  onStart: () => void;
}

const Home: React.FC<HomeProps> = ({ onStart }) => {
  return (
    <div className="h-full w-full overflow-y-auto bg-white text-neutral-900 font-sans selection:bg-black selection:text-white flex flex-col relative">
      
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none" 
           style={{ 
             backgroundImage: 'linear-gradient(to right, #f5f5f5 1px, transparent 1px), linear-gradient(to bottom, #f5f5f5 1px, transparent 1px)',
             backgroundSize: '40px 40px' 
           }}>
      </div>
      
      {/* Radial Gradient overlay for depth */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,white_100%)]"></div>

      {/* Header */}
      <header className="relative z-10 flex-shrink-0 flex justify-between items-center p-8 max-w-[1400px] mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="bg-black text-white w-10 h-10 flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif font-bold text-xl leading-none tracking-tight">vOx Juris</span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-neutral-400 font-medium">Architecture v1.0</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
           <div className="hidden md:flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-neutral-500 border border-neutral-200 px-3 py-1 bg-white/50 backdrop-blur-sm">
             <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
             System Operational
           </div>
           <a href="#" className="opacity-40 hover:opacity-100 transition-opacity">
             <Github className="w-5 h-5" />
           </a>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-16 w-full max-w-6xl mx-auto">
         
         <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="inline-block py-1 px-3 border border-black text-[10px] font-bold uppercase tracking-[0.2em] mb-4 hover:bg-black hover:text-white transition-colors cursor-default">
                Local-First Intelligence
            </span>
         </div>
         
         <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-medium mb-8 tracking-tight text-black leading-[0.9] animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
            Soberania Jurídica <br/>
            <span className="italic font-light text-neutral-400">Decodificada.</span>
         </h1>
         
         <p className="max-w-2xl mx-auto text-lg md:text-xl text-neutral-600 mb-12 font-light leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            Uma plataforma de simulação de alta precisão. 
            Sem nuvem. Sem intermediários. Sem latência.
            <br className="hidden md:block"/>
            <span className="text-black font-medium">O poder do Google Gemini rodando inteiramente sob seu controle.</span>
         </p>

         <div className="flex flex-col md:flex-row gap-6 items-center animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
            <button 
                onClick={onStart} 
                className="group relative px-8 py-4 bg-black text-white text-sm font-bold uppercase tracking-widest overflow-hidden transition-all hover:scale-105 active:scale-95"
            >
                <div className="absolute inset-0 w-0 bg-white transition-all duration-[250ms] ease-out group-hover:w-full opacity-10"></div>
                <span className="relative flex items-center gap-3">
                    Inicializar Sistema <ArrowRight className="w-4 h-4" />
                </span>
            </button>
            
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-black transition-colors flex items-center gap-2 group">
                <Key className="w-3 h-3 group-hover:rotate-45 transition-transform" /> 
                Gerar Chave de Acesso
            </a>
         </div>
      </main>

      {/* Technical Manifesto / Specs */}
      <section className="relative z-10 border-t border-neutral-200 bg-white w-full">
         <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-neutral-200">
            
            {/* Spec 1 */}
            <div className="p-8 group hover:bg-neutral-50 transition-colors">
                <Database className="w-8 h-8 mb-6 text-neutral-300 group-hover:text-black transition-colors" />
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-neutral-400">Core Architecture</h3>
                <p className="font-serif text-xl font-bold mb-2">IndexedDB Nativo</p>
                <p className="text-sm text-neutral-500 leading-relaxed">
                    Seus dados nunca saem do dispositivo. Persistência de nível militar diretamente no navegador do cliente.
                </p>
            </div>

            {/* Spec 2 */}
            <div className="p-8 group hover:bg-neutral-50 transition-colors">
                <Cpu className="w-8 h-8 mb-6 text-neutral-300 group-hover:text-black transition-colors" />
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-neutral-400">Processing Unit</h3>
                <p className="font-serif text-xl font-bold mb-2">Gemini 1.5 & 3.0</p>
                <p className="text-sm text-neutral-500 leading-relaxed">
                    Integração direta via SDK Client-Side. Acesse modelos Pro e Flash com zero latência de servidor intermediário.
                </p>
            </div>

            {/* Spec 3 */}
            <div className="p-8 group hover:bg-neutral-50 transition-colors">
                <Globe className="w-8 h-8 mb-6 text-neutral-300 group-hover:text-black transition-colors" />
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-neutral-400">Network Protocol</h3>
                <p className="font-serif text-xl font-bold mb-2">BYOK Security</p>
                <p className="text-sm text-neutral-500 leading-relaxed">
                    "Bring Your Own Key". Criptografia em trânsito TLS 1.3 diretamente do seu browser para os servidores do Google.
                </p>
            </div>

             {/* Spec 4 */}
             <div className="p-8 group hover:bg-neutral-50 transition-colors flex flex-col justify-between">
                <div>
                    <Code2 className="w-8 h-8 mb-6 text-neutral-300 group-hover:text-black transition-colors" />
                    <h3 className="font-mono text-xs font-bold uppercase tracking-wider mb-2 text-neutral-400">Platform</h3>
                    <p className="font-serif text-xl font-bold mb-2">Open Source</p>
                </div>
                <div className="mt-4 pt-4 border-t border-dashed border-neutral-300">
                    <div className="flex justify-between items-center text-[10px] uppercase font-mono text-neutral-500">
                        <span>React 19</span>
                        <span>Vite</span>
                        <span>Tailwind</span>
                    </div>
                </div>
            </div>

         </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-black text-white py-12 flex-shrink-0">
         <div className="max-w-[1400px] mx-auto px-8 flex flex-col md:flex-row justify-between items-end gap-8">
            <div className="space-y-4">
                <div className="flex items-center gap-2 font-serif font-bold text-lg">
                    <Scale className="w-5 h-5" /> vOx Juris
                </div>
                <p className="text-neutral-500 text-sm max-w-md font-light leading-relaxed">
                    Uma iniciativa para democratizar o acesso à inteligência jurídica de alta performance. 
                    Construído com rigor acadêmico e paixão pela tecnologia.
                </p>
            </div>
            
            <div className="text-right space-y-2">
                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">Developed by</p>
                <p className="font-bold">Prof. André Almeida</p>
                <div className="flex gap-4 justify-end mt-4 text-neutral-500">
                    <span className="hover:text-white transition-colors cursor-pointer text-xs">MIT License</span>
                    <span className="hover:text-white transition-colors cursor-pointer text-xs">Privacy Protocol</span>
                </div>
            </div>
         </div>
      </footer>
    </div>
  );
};

export default Home;