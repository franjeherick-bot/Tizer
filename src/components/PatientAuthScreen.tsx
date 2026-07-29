import React, { useState } from 'react';
import { Syringe, Heart, Calendar, User, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

interface PatientAuthScreenProps {
  onLogin: (name: string, birthDate: string) => void;
  onLoadDemo: () => void;
}

export const PatientAuthScreen: React.FC<PatientAuthScreenProps> = ({
  onLogin,
  onLoadDemo,
}) => {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Por favor, digite o nome completo da paciente.');
      return;
    }
    if (!birthDate) {
      setError('Por favor, informe a data de nascimento / aniversário.');
      return;
    }
    setError('');
    onLogin(name.trim(), birthDate);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6 selection:bg-teal-100 selection:text-teal-900">
      <div className="max-w-md w-full space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/30">
            <Syringe className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">TirzeTrack</h1>
            <p className="text-xs font-semibold text-teal-700 uppercase tracking-widest mt-0.5">
              Prontuário & Diário Digital GLP-1 / Tirzepatida
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/60 border border-slate-200/80 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
              <User className="w-5.5 h-5.5 text-teal-600" />
              <span>Acessar Prontuário</span>
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Informe o nome e data de nascimento da paciente.
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl p-3 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Patient Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Nome da Paciente
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Ex: Maria Clara Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 transition font-medium"
                  id="login-input-name"
                />
              </div>
            </div>

            {/* Birth Date */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Data de Nascimento / Aniversário
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-base text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 transition font-medium"
                  id="login-input-birthdate"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-bold text-base rounded-xl shadow-md shadow-teal-600/20 hover:shadow-teal-600/30 transition duration-200 flex items-center justify-center space-x-2"
              id="login-submit-button"
            >
              <span>Acessar Paciente</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          {/* Quick Demo Access */}
          <div className="pt-3 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={onLoadDemo}
              className="text-slate-600 hover:text-slate-900 text-sm font-semibold inline-flex items-center space-x-1.5 transition"
              id="login-demo-button"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Usar perfil de exemplo (Ana Silva)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
