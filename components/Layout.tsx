import React, { useEffect, useState } from 'react';
import { Scale, Briefcase, Gavel, Settings, User, BookOpen } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  onChangeView: (view: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onChangeView }) => {
  const [userName, setUserName] = useState<string>('Advogado');

  useEffect(() => {
    const name = localStorage.getItem('VOX_JURIS_USER_NAME');
    if (name) setUserName(name);
  }, []);

  const navItems = [
    { id: 'cases', label: 'Escritório (Casos)', icon: Briefcase },
    { id: 'personas', label: 'Tribunal (Personas)', icon: Gavel },
    { id: 'simulation', label: 'Arena de Simulação', icon: Scale },
    { id: 'tutorial', label: 'Manual Operacional', icon: BookOpen },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full bg-white text-neutral-900 font-sans">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 bg-black text-white flex flex-col items-center lg:items-start transition-all duration-300 shadow-xl z-20 border-r border-neutral-800">
        <div className="p-6 flex items-center gap-3 w-full justify-center lg:justify-start">
          <div className="bg-white text-black p-2 rounded-lg">
             <Scale className="w-6 h-6" />
          </div>
          <span className="text-xl font-serif font-bold tracking-tight hidden lg:block">vOx Juris</span>
        </div>

        <nav className="w-full flex-1 px-4 space-y-2 mt-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200 border border-transparent ${
                activeView === item.id
                  ? 'bg-white text-black shadow-lg translate-x-1 font-semibold'
                  : 'text-neutral-400 hover:text-white hover:border-neutral-700 hover:bg-neutral-900'
              }`}
            >
              <item.icon className={`w-5 h-5 shrink-0 ${activeView === item.id ? 'stroke-[2.5px]' : ''}`} />
              <span className="hidden lg:block text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-neutral-900 w-full bg-neutral-950">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-neutral-400" />
             </div>
             <div className="hidden lg:block overflow-hidden">
                <p className="text-xs font-bold text-white truncate">{userName}</p>
                <p className="text-[10px] text-neutral-500 uppercase tracking-wider">Online</p>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative flex flex-col bg-neutral-50">
        <div className="flex-1 overflow-y-auto p-4 md:p-10 scroll-smooth">
            {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;