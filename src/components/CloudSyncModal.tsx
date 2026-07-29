import React, { useState } from 'react';
import { CloudCheck, Copy, Check, Key, Smartphone, Monitor, ShieldCheck, X } from 'lucide-react';

interface CloudSyncModalProps {
  currentSyncId: string;
  onClose: () => void;
  onSwitchSyncId: (newSyncId: string) => void;
}

export const CloudSyncModal: React.FC<CloudSyncModalProps> = ({
  currentSyncId,
  onClose,
  onSwitchSyncId,
}) => {
  const [copied, setCopied] = useState(false);
  const [inputSyncId, setInputSyncId] = useState('');

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSyncId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConnectOther = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputSyncId.trim()) return;
    onSwitchSyncId(inputSyncId.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl space-y-5">
        <div className="flex justify-between items-center border-b pb-3">
          <div className="flex items-center space-x-2">
            <CloudCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="text-lg font-bold text-slate-900">Sincronização em Nuvem</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-950 space-y-1">
          <div className="flex items-center space-x-1.5 font-bold text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Seus dados já estão sendo salvos no Firebase Cloud!</span>
          </div>
          <p className="text-emerald-800 leading-relaxed">
            Qualquer alteração que você fizer é sincronizada instantaneamente com o banco de dados cloud Firestore.
          </p>
        </div>

        {/* Sync Code Box */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Seu Código de Sincronização (Dispositivo Atual)
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              readOnly
              value={currentSyncId}
              className="flex-1 bg-slate-100 border border-slate-300 rounded-xl p-2.5 font-mono text-xs text-slate-900 font-semibold selection:bg-teal-200"
            />
            <button
              onClick={handleCopy}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl transition flex items-center space-x-1 flex-shrink-0"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copiado!' : 'Copiar'}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Copie este código para acessar seus mesmos dados em outro celular ou computador.
          </p>
        </div>

        {/* Connect to another account/code */}
        <form onSubmit={handleConnectOther} className="space-y-2 pt-3 border-t">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Conectar a outro Código de Sincronização
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              placeholder="Cole o código de outro dispositivo..."
              value={inputSyncId}
              onChange={(e) => setInputSyncId(e.target.value)}
              className="flex-1 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-mono outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              disabled={!inputSyncId.trim()}
              className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex-shrink-0"
            >
              Conectar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
