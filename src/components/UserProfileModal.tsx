import React, { useState } from 'react';
import { UserProfile } from '../types';
import { User, Save, X } from 'lucide-react';

interface UserProfileModalProps {
  userProfile: UserProfile;
  onSave: (updatedProfile: UserProfile) => void;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  userProfile,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(userProfile.name);
  const [initialWeightKg, setInitialWeightKg] = useState(userProfile.initialWeightKg.toString());
  const [targetWeightKg, setTargetWeightKg] = useState(userProfile.targetWeightKg.toString());
  const [heightCm, setHeightCm] = useState(userProfile.heightCm.toString());
  const [currentDoseMg, setCurrentDoseMg] = useState(userProfile.currentDoseMg.toString());
  const [injectionDayOfWeek, setInjectionDayOfWeek] = useState(userProfile.injectionDayOfWeek.toString());
  const [dailyProteinGoalG, setDailyProteinGoalG] = useState(userProfile.dailyProteinGoalG.toString());
  const [waterGoalMl, setWaterGoalMl] = useState(userProfile.waterGoalMl.toString());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...userProfile,
      name,
      initialWeightKg: parseFloat(initialWeightKg) || userProfile.initialWeightKg,
      targetWeightKg: parseFloat(targetWeightKg) || userProfile.targetWeightKg,
      heightCm: parseFloat(heightCm) || userProfile.heightCm,
      currentDoseMg: parseFloat(currentDoseMg) || userProfile.currentDoseMg,
      injectionDayOfWeek: parseInt(injectionDayOfWeek) || 5,
      dailyProteinGoalG: parseFloat(dailyProteinGoalG) || 90,
      waterGoalMl: parseFloat(waterGoalMl) || 2500,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b pb-3">
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-teal-600" />
            <h3 className="text-lg font-bold text-slate-900">Configurações do Perfil & Tratamento</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-slate-700 font-medium mb-1">Seu Nome</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-medium mb-1">Peso Inicial (kg)</label>
              <input
                type="number"
                step="0.1"
                value={initialWeightKg}
                onChange={(e) => setInitialWeightKg(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">Meta de Peso Final (kg)</label>
              <input
                type="number"
                step="0.1"
                value={targetWeightKg}
                onChange={(e) => setTargetWeightKg(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none font-bold text-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-medium mb-1">Altura (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">Dose Atual de Tirzepatida</label>
              <select
                value={currentDoseMg}
                onChange={(e) => setCurrentDoseMg(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none font-semibold"
              >
                <option value="2.5">2.5 mg</option>
                <option value="5.0">5.0 mg</option>
                <option value="7.5">7.5 mg</option>
                <option value="10.0">10.0 mg</option>
                <option value="12.5">12.5 mg</option>
                <option value="15.0">15.0 mg</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-medium mb-1">Dia da Injeção na Semana</label>
              <select
                value={injectionDayOfWeek}
                onChange={(e) => setInjectionDayOfWeek(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
              >
                <option value="0">Domingo</option>
                <option value="1">Segunda-feira</option>
                <option value="2">Terça-feira</option>
                <option value="3">Quarta-feira</option>
                <option value="4">Quinta-feira</option>
                <option value="5">Sexta-feira</option>
                <option value="6">Sábado</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">Meta Diária de Proteína (g)</label>
              <input
                type="number"
                value={dailyProteinGoalG}
                onChange={(e) => setDailyProteinGoalG(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none font-bold text-amber-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-medium mb-1">Meta Diária de Água (ml)</label>
            <input
              type="number"
              step="100"
              value={waterGoalMl}
              onChange={(e) => setWaterGoalMl(e.target.value)}
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none font-bold text-sky-700"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg transition flex items-center space-x-1"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Alterações</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
