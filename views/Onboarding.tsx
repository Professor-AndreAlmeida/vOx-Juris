import React, { useState } from 'react';
import { Key, User, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import Button from '../components/Button';

interface OnboardingProps {
  step: 'API_KEY' | 'USER_NAME';
  onComplete: (value: string) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ step, onComplete }) => {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      setError('Este campo é obrigatório.');
      return;
    }
    // Basic validation
    if (step === 'API_KEY' && !inputValue.startsWith('AIza')) {
        setError('A chave parece inválida. Ela deve começar com "AIza".');
        return;
    }
    onComplete(inputValue);
    setInputValue('');
    setError('');
  };

  return (
    <div className="min-h-screen w-full bg-neutral-50 flex flex-col items-center justify-center p-4 animate-in fade-in duration-500">
      <div className="w-full max-w-md bg-white border border-neutral-300 shadow-2xl p-8 md:p-10 relative">
        {/* Progress Indicator */}
        <div className="absolute top-0 left-0 w-full h-1 bg-neutral-100">
            <div 
                className="h-full bg-black transition-all duration-500" 
                style={{ width: step === 'API_KEY' ? '50%' : '100%' }}
            ></div>
        </div>

        <div className="mb-8 text-center">
            <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4">
                {step === 'API_KEY' ? <Key className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>
            <h2 className="text-2xl font-serif font-bold text-neutral-900">
                {step === 'API_KEY' ? 'Configuração da IA' : 'Identificação'}
            </h2>
            <p className="text-neutral-500 text-sm mt-2 leading-relaxed">
                {step === 'API_KEY' 
                    ? 'Para funcionar, o vOx Juris precisa se comunicar com o Google Gemini. Insira sua chave abaixo.' 
                    : 'Como devemos chamar você dentro do sistema?'}
            </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-xs font-bold uppercase text-neutral-500 tracking-wider mb-2">
                    {step === 'API_KEY' ? 'Google Gemini API Key' : 'Nome do Advogado(a)'}
                </label>
                <input 
                    autoFocus
                    type={step === 'API_KEY' ? "password" : "text"}
                    className={`w-full p-4 border rounded-none outline-none transition-all font-mono text-sm ${
                        error ? 'border-red-500 focus:border-red-500' : 'border-neutral-300 focus:border-black focus:ring-1 focus:ring-black'
                    }`}
                    placeholder={step === 'API_KEY' ? "Cole aqui (AIza...)" : "Ex: Dr. André Almeida"}
                    value={inputValue}
                    onChange={(e) => {
                        setInputValue(e.target.value);
                        setError('');
                    }}
                />
                {error && <p className="text-red-600 text-xs mt-2 flex items-center"><ShieldCheck className="w-3 h-3 mr-1"/> {error}</p>}
                
                {step === 'API_KEY' && (
                    <a 
                        href="https://aistudio.google.com/app/apikey" 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-[10px] uppercase tracking-wider text-neutral-400 hover:text-black mt-2 inline-block underline underline-offset-2"
                    >
                        Não tem uma chave? Gerar agora
                    </a>
                )}
            </div>

            <Button type="submit" className="w-full py-4 text-base" disabled={!inputValue}>
                {step === 'API_KEY' ? 'Validar e Continuar' : 'Acessar Escritório'} <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-neutral-100 text-center">
            <p className="text-[10px] text-neutral-400 uppercase tracking-widest flex items-center justify-center gap-2">
                <ShieldCheck className="w-3 h-3" /> Seus dados ficam salvos apenas no seu dispositivo
            </p>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;