import React, { useEffect, useState } from 'react';
import { Plus, UserCog, Trash2, Star, Pencil, Lock } from 'lucide-react';
import { Persona } from '../types';
import * as db from '../services/db';
import Button from '../components/Button';

const Personas: React.FC = () => {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<Partial<Persona>>({ type: 'JUDGE', aggressiveness: 5 });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadPersonas();
  }, []);

  const loadPersonas = async () => {
    const list = await db.getPersonas();
    // Sort: Favorites first, then alphabetical
    list.sort((a, b) => {
        if (a.isFavorite === b.isFavorite) return a.name.localeCompare(b.name);
        return a.isFavorite ? -1 : 1;
    });
    setPersonas(list);
  };

  const handleEdit = (p: Persona) => {
      setFormData(p);
      setEditingId(p.id);
      setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.style || !formData.bias) return;
    
    const newPersona: Persona = {
      id: editingId || crypto.randomUUID(),
      name: formData.name,
      type: formData.type as any,
      style: formData.style,
      bias: formData.bias,
      aggressiveness: formData.aggressiveness || 5,
      isFavorite: formData.isFavorite || false,
      isDefault: formData.isDefault || false
    };
    
    await db.savePersona(newPersona);
    closeModal();
    loadPersonas();
  };

  const handleDelete = async (p: Persona) => {
    if (p.isDefault) {
        if (!confirm(`"${p.name}" é uma persona padrão do sistema. Se você apagá-la, ela será restaurada se você limpar o banco de dados. Deseja continuar?`)) {
            return;
        }
    }
    if (confirm(`Tem certeza que deseja excluir ${p.name}?`)) {
        await db.deletePersona(p.id);
        loadPersonas();
    }
  };

  const toggleFavorite = async (p: Persona) => {
      const updated = { ...p, isFavorite: !p.isFavorite };
      await db.savePersona(updated);
      loadPersonas();
  };

  const closeModal = () => {
      setShowModal(false);
      setEditingId(null);
      setFormData({ type: 'JUDGE', aggressiveness: 5, name: '', style: '', bias: '' });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center border-b border-neutral-200 pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-neutral-900">Câmara de Personas</h1>
          <p className="text-neutral-500 mt-1">Crie, edite e gerencie Juízes e Promotores simulados</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4 mr-2" /> Criar Persona
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {personas.map(p => (
          <div key={p.id} className={`bg-white p-6 rounded-none border shadow-sm transition-all group relative ${p.isFavorite ? 'border-black ring-1 ring-black/5' : 'border-neutral-300 hover:border-black hover:shadow-lg'}`}>
            
            {/* Action Bar */}
            <div className="flex justify-between items-start mb-4">
              <div className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest border ${
                p.type === 'JUDGE' ? 'bg-black text-white border-black' : 
                p.type === 'PROSECUTOR' ? 'bg-white text-black border-black' :
                'bg-neutral-200 text-neutral-600 border-neutral-300'
              }`}>
                {p.type === 'JUDGE' ? 'Juiz(a)' : p.type === 'PROSECUTOR' ? 'Promotor(a)' : 'Defesa'}
              </div>
              
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => toggleFavorite(p)} className="p-1.5 hover:bg-neutral-100 rounded text-neutral-400 hover:text-yellow-500 transition-colors" title="Favoritar">
                    <Star className={`w-4 h-4 ${p.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                 </button>
                 <button onClick={() => handleEdit(p)} className="p-1.5 hover:bg-neutral-100 rounded text-neutral-400 hover:text-black transition-colors" title="Editar">
                    <Pencil className="w-4 h-4" />
                 </button>
                 <button onClick={() => handleDelete(p)} className="p-1.5 hover:bg-neutral-100 rounded text-neutral-400 hover:text-red-600 transition-colors" title="Excluir">
                    <Trash2 className="w-4 h-4" />
                 </button>
              </div>
              {/* Always show star if favorite, even if not hovering */}
              {p.isFavorite && <div className="absolute top-6 right-6 group-hover:hidden"><Star className="w-4 h-4 fill-yellow-500 text-yellow-500" /></div>}
            </div>
            
            <h3 className="text-xl font-bold text-neutral-900 mb-2 font-serif flex items-center gap-2">
                {p.name}
                {p.isDefault && (
                    <span title="Persona Padrão">
                        <Lock className="w-3 h-3 text-neutral-300" />
                    </span>
                )}
            </h3>
            
            <div className="space-y-4 mt-6 text-sm">
              <div className="border-l-2 border-black pl-3">
                <span className="text-neutral-500 block text-[10px] uppercase tracking-wider mb-1">Estilo</span>
                <span className="text-neutral-900 font-medium">{p.style}</span>
              </div>
              <div className="border-l-2 border-neutral-200 pl-3">
                <span className="text-neutral-500 block text-[10px] uppercase tracking-wider mb-1">Viés Predominante</span>
                <span className="text-neutral-900 italic">"{p.bias}"</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px] uppercase tracking-wider mb-2 flex justify-between">
                    <span>Rigor / Combatividade</span>
                    <span>{p.aggressiveness}/10</span>
                </span>
                <div className="w-full bg-neutral-100 h-1.5 border border-neutral-200">
                  <div className="bg-black h-1.5" style={{ width: `${p.aggressiveness * 10}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        ))}
        {personas.length === 0 && (
            <div className="col-span-full py-20 flex flex-col items-center justify-center text-neutral-400 bg-neutral-50 border border-dashed border-neutral-300 rounded-lg">
                <UserCog className="w-12 h-12 mb-4 opacity-20 text-black" />
                <p className="font-light">Carregando personas...</p>
            </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-none shadow-2xl w-full max-w-lg p-8 border border-black animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-serif font-bold mb-6 text-neutral-900">
                {editingId ? 'Editar Persona' : 'Nova Persona'}
            </h2>
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div>
                    <label className="label-bw">Nome</label>
                    <input required className="input-bw" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ex: Sérgio M." autoFocus />
                </div>
                <div>
                    <label className="label-bw">Papel</label>
                    <div className="relative">
                        <select className="input-bw appearance-none" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}>
                            <option value="JUDGE">Juiz</option>
                            <option value="PROSECUTOR">Promotor</option>
                            <option value="DEFENSE">Defesa</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-neutral-700">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                    </div>
                </div>
              </div>

              <div>
                <label className="label-bw">Estilo Jurídico</label>
                <input required className="input-bw" value={formData.style || ''} onChange={e => setFormData({...formData, style: e.target.value})} placeholder="Ex: Legalista, Punitivista, Garantista..." />
              </div>

              <div>
                <label className="label-bw">Viés / Personalidade</label>
                <textarea required className="input-bw resize-none" rows={2} value={formData.bias || ''} onChange={e => setFormData({...formData, bias: e.target.value})} placeholder="Ex: Impaciente com teses prolixas. Foca muito em provas técnicas." />
              </div>

              <div>
                <label className="label-bw mb-2 flex justify-between">
                    <span>Agressividade / Rigidez</span>
                    <span className="font-bold">{formData.aggressiveness}</span>
                </label>
                <input type="range" min="1" max="10" className="w-full accent-black cursor-pointer" value={formData.aggressiveness} onChange={e => setFormData({...formData, aggressiveness: parseInt(e.target.value)})} />
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <Button type="button" variant="ghost" onClick={closeModal}>Cancelar</Button>
                <Button type="submit">{editingId ? 'Salvar Alterações' : 'Criar'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
      <style>{`
        .input-bw {
            display: block; width: 100%; border-radius: 0; border: 1px solid #d4d4d4; 
            padding: 0.6rem; outline: none; transition: all 0.2s; background: #fff;
        }
        .input-bw:focus { border-color: #000; box-shadow: 0 0 0 1px #000; }
        .label-bw {
            display: block; font-size: 0.75rem; font-weight: 700; 
            text-transform: uppercase; color: #737373; margin-bottom: 0.25rem; letter-spacing: 0.05em;
        }
      `}</style>
    </div>
  );
};

export default Personas;