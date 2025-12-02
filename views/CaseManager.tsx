import React, { useEffect, useState } from 'react';
import { Plus, FolderOpen, Trash2, Calendar, User } from 'lucide-react';
import { Case } from '../types';
import * as db from '../services/db';
import Button from '../components/Button';

interface CaseManagerProps {
  onSelectCase: (caseId: string) => void;
}

const CaseManager: React.FC<CaseManagerProps> = ({ onSelectCase }) => {
  const [cases, setCases] = useState<Case[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newCaseData, setNewCaseData] = useState({ title: '', clientName: '', description: '' });

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    const data = await db.getCases();
    // Sort desc
    setCases(data.sort((a, b) => b.createdAt - a.createdAt));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const newCase: Case = {
      id: crypto.randomUUID(),
      title: newCaseData.title,
      clientName: newCaseData.clientName,
      description: newCaseData.description,
      createdAt: Date.now()
    };
    await db.saveCase(newCase);
    setShowModal(false);
    setNewCaseData({ title: '', clientName: '', description: '' });
    loadCases();
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Tem certeza? Todos os arquivos e histórico serão apagados.')) {
      await db.deleteCase(id);
      loadCases();
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center border-b border-neutral-200 pb-6">
        <div>
            <h1 className="text-3xl font-serif font-bold text-neutral-900">Escritório Digital</h1>
            <p className="text-neutral-500 mt-1">Gerencie seus processos e documentos</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4 mr-2" /> Novo Caso
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cases.map((c) => (
          <div 
            key={c.id}
            onClick={() => onSelectCase(c.id)}
            className="group bg-white rounded-none border border-neutral-300 p-6 cursor-pointer hover:border-black hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-52 relative overflow-hidden"
          >
            <div className="pl-1">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-bold text-neutral-900 line-clamp-1 group-hover:underline decoration-1 underline-offset-4">{c.title}</h3>
                <FolderOpen className="text-neutral-400 group-hover:text-black transition-colors" />
              </div>
              <p className="text-sm text-neutral-500 line-clamp-3 font-light leading-relaxed">{c.description || 'Sem descrição.'}</p>
            </div>
            
            <div className="space-y-3 mt-4 pt-4 border-t border-neutral-100 pl-1">
                <div className="flex items-center text-xs font-medium text-neutral-600 uppercase tracking-wide">
                    <User className="w-3 h-3 mr-2" />
                    <span className="truncate">{c.clientName}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-neutral-400">
                    <span className="flex items-center">
                        <Calendar className="w-3 h-3 mr-2" />
                        {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                    <button 
                        onClick={(e) => handleDelete(e, c.id)}
                        className="p-1.5 hover:bg-black hover:text-white rounded-md transition-colors text-neutral-400"
                        title="Excluir Caso"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>
          </div>
        ))}

        {cases.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-neutral-400 border border-dashed border-neutral-300 rounded-lg bg-neutral-50">
            <FolderOpen className="w-12 h-12 mb-4 opacity-20 text-black" />
            <p className="font-light">Nenhum caso encontrado. Inicie seu primeiro processo.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-none shadow-2xl w-full max-w-md p-8 border border-black">
            <h2 className="text-2xl font-serif font-bold mb-6 text-neutral-900">Novo Processo</h2>
            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-1">Título do Caso</label>
                <input 
                  required
                  type="text" 
                  className="input-bw"
                  value={newCaseData.title}
                  onChange={e => setNewCaseData({...newCaseData, title: e.target.value})}
                  placeholder="Ex: Ação Penal 1234/23"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-1">Nome do Cliente</label>
                <input 
                  required
                  type="text" 
                  className="input-bw"
                  value={newCaseData.clientName}
                  onChange={e => setNewCaseData({...newCaseData, clientName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-1">Descrição</label>
                <textarea 
                  className="input-bw resize-none"
                  value={newCaseData.description}
                  onChange={e => setNewCaseData({...newCaseData, description: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <Button type="button" variant="ghost" onClick={() => setShowModal(false)}>Cancelar</Button>
                <Button type="submit">Criar Processo</Button>
              </div>
            </form>
          </div>
        </div>
      )}
      <style>{`
        .input-bw {
            display: block; width: 100%; border-radius: 0; 
            border: 1px solid #d4d4d4; padding: 0.75rem; 
            outline: none; transition: all 0.2s;
            font-size: 0.95rem; background-color: #fff;
        }
        .input-bw:focus { 
            border-color: #000; 
            box-shadow: 0 0 0 1px #000;
        }
      `}</style>
    </div>
  );
};

export default CaseManager;