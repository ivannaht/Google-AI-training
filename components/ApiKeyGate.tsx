import React, { useEffect, useState } from 'react';
import { Key, Lock } from 'lucide-react';

interface ApiKeyGateProps {
  onKeySelected: () => void;
}

export const ApiKeyGate: React.FC<ApiKeyGateProps> = ({ onKeySelected }) => {
  const [checking, setChecking] = useState(true);

  const checkKey = async () => {
    try {
      // Access aistudio via type assertion to bypass global type conflicts
      const aiStudio = (window as any).aistudio;
      if (aiStudio && await aiStudio.hasSelectedApiKey()) {
        onKeySelected();
      }
    } catch (e) {
      console.error("Error checking API key:", e);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectKey = async () => {
    // Access aistudio via type assertion to bypass global type conflicts
    const aiStudio = (window as any).aistudio;
    if (aiStudio) {
      try {
        await aiStudio.openSelectKey();
        // Assume success if no error, as per instructions
        onKeySelected();
      } catch (e) {
        console.error("Selection failed or cancelled", e);
      }
    } else {
        alert("AI Studio environment not detected.");
    }
  };

  if (checking) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950 text-white">
        <div className="animate-pulse">Checking permissions...</div>
    </div>
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-200 p-4">
      <div className="max-w-md w-full bg-slate-900 rounded-2xl border border-slate-800 p-8 shadow-2xl text-center">
        <div className="mx-auto w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mb-6 text-indigo-400">
          <Lock size={32} />
        </div>
        
        <h1 className="text-2xl font-bold mb-3 text-white">Access Required</h1>
        <p className="text-slate-400 mb-8">
          To use the high-quality Veo video generation models, you must connect a billing-enabled Google Cloud Project.
        </p>

        <button 
          onClick={handleSelectKey}
          className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2 group"
        >
          <Key size={18} className="group-hover:rotate-12 transition-transform" />
          Select API Key
        </button>

        <div className="mt-6 text-xs text-slate-500">
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-indigo-400 underline decoration-indigo-500/30"
          >
            Learn more about billing
          </a>
        </div>
      </div>
    </div>
  );
};