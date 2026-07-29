import React, { useState } from 'react';
import { Scale, TrendingDown, Plus, Award, Target, Ruler, Activity } from 'lucide-react';
import { WeightLog, UserProfile } from '../types';

interface WeightTrackerProps {
  weightLogs: WeightLog[];
  userProfile: UserProfile;
  onAddWeight: (log: Omit<WeightLog, 'id'>) => void;
  autoOpenModal?: boolean;
}

export const WeightTracker: React.FC<WeightTrackerProps> = ({
  weightLogs,
  userProfile,
  onAddWeight,
  autoOpenModal,
}) => {
  const [showModal, setShowModal] = useState(false);

  React.useEffect(() => {
    if (autoOpenModal) {
      setShowModal(true);
    }
  }, [autoOpenModal]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [weightKg, setWeightKg] = useState<string>('');
  const [waistCm, setWaistCm] = useState<string>('');
  const [hipCm, setHipCm] = useState<string>('');
  const [chestCm, setChestCm] = useState<string>('');
  const [notes, setNotes] = useState('');

  const sortedLogs = [...weightLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const currentWeight = sortedLogs.length > 0 ? sortedLogs[sortedLogs.length - 1].weightKg : userProfile.initialWeightKg;
  const initialWeight = userProfile.initialWeightKg;
  const targetWeight = userProfile.targetWeightKg;

  const totalLostKg = (initialWeight - currentWeight).toFixed(1);
  const remainingKg = (currentWeight - targetWeight).toFixed(1);

  // Height and BMI
  const heightM = userProfile.heightCm / 100;
  const bmi = Number((currentWeight / (heightM * heightM)).toFixed(1));

  const getBmiCategory = (val: number) => {
    if (val < 18.5) return { label: 'Abaixo do peso', color: 'text-sky-600 bg-sky-50 border-sky-200' };
    if (val < 25.0) return { label: 'Peso Saudável', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (val < 30.0) return { label: 'Sobrepeso', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    if (val < 35.0) return { label: 'Obesidade Grau I', color: 'text-orange-700 bg-orange-50 border-orange-200' };
    if (val < 40.0) return { label: 'Obesidade Grau II', color: 'text-red-700 bg-red-50 border-red-200' };
    return { label: 'Obesidade Grau III', color: 'text-red-800 bg-red-100 border-red-300' };
  };

  const bmiCategory = getBmiCategory(bmi);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weightKg) return;
    onAddWeight({
      date,
      weightKg: parseFloat(weightKg),
      waistCm: waistCm ? parseFloat(waistCm) : undefined,
      hipCm: hipCm ? parseFloat(hipCm) : undefined,
      chestCm: chestCm ? parseFloat(chestCm) : undefined,
      notes,
    });
    setShowModal(false);
    setWeightKg('');
    setWaistCm('');
    setHipCm('');
    setChestCm('');
    setNotes('');
  };

  // SVG Chart points calculation
  const chartHeight = 180;
  const chartWidth = 600;
  const weightsList = sortedLogs.map(l => l.weightKg);
  const minW = Math.min(...(weightsList.length > 0 ? weightsList : [initialWeight, targetWeight]), targetWeight) - 2;
  const maxW = Math.max(...(weightsList.length > 0 ? weightsList : [initialWeight, targetWeight]), initialWeight) + 2;
  const safeRange = maxW - minW > 0 ? maxW - minW : 10;

  const getX = (index: number) => {
    if (sortedLogs.length <= 1) return chartWidth / 2;
    return (index / (sortedLogs.length - 1)) * (chartWidth - 60) + 30;
  };

  const getY = (w: number) => {
    return chartHeight - ((w - minW) / safeRange) * (chartHeight - 40) - 20;
  };

  const pointsString = sortedLogs.map((log, i) => `${getX(i)},${getY(log.weightKg)}`).join(' ');

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Scale className="w-6 h-6 text-emerald-600" />
            <h2 className="text-xl font-bold text-slate-900">Perda de Peso Semanal & Medidas</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Acompanhe a evolução do seu peso, perda de gordura corporal e alteração nas medidas físicas.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition flex items-center space-x-2"
          id="btn-new-weight"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Pesagem</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Peso Atual</span>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{currentWeight} <span className="text-sm font-normal text-slate-500">kg</span></div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">-{totalLostKg} kg eliminados</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Meta Final</span>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{targetWeight} <span className="text-sm font-normal text-slate-500">kg</span></div>
          <div className="text-xs text-slate-500 font-medium mt-1">Faltam apenas {remainingKg} kg</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Índice IMC</span>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{bmi}</div>
          <div className={`text-xs px-2.5 py-0.5 rounded-full font-bold border inline-block mt-1 ${bmiCategory.color}`}>
            {bmiCategory.label}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Média Semanal</span>
          <div className="text-3xl font-extrabold text-teal-700 mt-1">
            -{userProfile.weeklyTargetKg} <span className="text-sm font-normal text-slate-500">kg/sem</span>
          </div>
          <div className="text-xs text-slate-500 font-medium mt-1">Ritmo saudável com GLP-1</div>
        </div>
      </div>

      {/* SVG Trajectory Chart */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <Activity className="w-5 h-5 text-emerald-600" />
            <span>Gráfico de Evolução do Peso</span>
          </h3>
          <span className="text-xs text-slate-400">Total de {sortedLogs.length} registros</span>
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[500px]">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-48 overflow-visible">
              {/* Background Horizontal Grid Lines */}
              {[minW, (minW + maxW) / 2, maxW].map((val, idx) => {
                const y = getY(val);
                return (
                  <g key={idx}>
                    <line x1="30" y1={y} x2={chartWidth - 30} y2={y} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                    <text x="25" y={y + 4} fontSize="10" fill="#94a3b8" textAnchor="end">{Math.round(val)}kg</text>
                  </g>
                );
              })}

              {/* Target line */}
              <line 
                x1="30" 
                y1={getY(targetWeight)} 
                x2={chartWidth - 30} 
                y2={getY(targetWeight)} 
                stroke="#10b981" 
                strokeWidth="1.5" 
                strokeDasharray="6 6" 
              />
              <text x={chartWidth - 25} y={getY(targetWeight) + 4} fontSize="10" fill="#10b981" fontWeight="bold">Meta {targetWeight}kg</text>

              {/* Trend Polyline */}
              {sortedLogs.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#0d9488"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={pointsString}
                />
              )}

              {/* Data Points */}
              {sortedLogs.map((log, i) => {
                const cx = getX(i);
                const cy = getY(log.weightKg);
                return (
                  <g key={log.id} className="group cursor-pointer">
                    <circle cx={cx} cy={cy} r="6" fill="#0d9488" stroke="#ffffff" strokeWidth="2" />
                    <text cx={cx} y={cy - 12} fontSize="11" fill="#0f172a" fontWeight="bold" textAnchor="middle">
                      {log.weightKg}kg
                    </text>
                    <text cx={cx} y={chartHeight - 5} fontSize="10" fill="#64748b" textAnchor="middle">
                      {new Date(log.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 mb-4">Histórico de Pesagens & Medidas Corporal</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase text-[11px]">
                <th className="py-3 px-4">Data</th>
                <th className="py-3 px-4">Peso (kg)</th>
                <th className="py-3 px-4">Variação</th>
                <th className="py-3 px-4">Cintura</th>
                <th className="py-3 px-4">Quadril</th>
                <th className="py-3 px-4">Tórax</th>
                <th className="py-3 px-4">Notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedLogs.slice().reverse().map((log, index, arr) => {
                const prevLog = arr[index + 1];
                const diff = prevLog ? (log.weightKg - prevLog.weightKg).toFixed(1) : '—';
                const isLoss = Number(diff) < 0;
                return (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {new Date(log.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {log.weightKg} kg
                    </td>
                    <td className="py-3 px-4">
                      {diff === '—' ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <span className={`font-bold px-2 py-0.5 rounded text-xs ${
                          isLoss ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {isLoss ? diff : `+${diff}`} kg
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{log.waistCm ? `${log.waistCm} cm` : '—'}</td>
                    <td className="py-3 px-4 text-slate-700">{log.hipCm ? `${log.hipCm} cm` : '—'}</td>
                    <td className="py-3 px-4 text-slate-700">{log.chestCm ? `${log.chestCm} cm` : '—'}</td>
                    <td className="py-3 px-4 text-slate-500 italic max-w-xs truncate">{log.notes || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Log Weight */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Registrar Pesagem & Medidas</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Data da Pesagem</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Peso Atual (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Ex: 84.5"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-base"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <label className="block text-slate-600 text-[11px] font-medium mb-1">Cintura (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="92"
                    value={waistCm}
                    onChange={(e) => setWaistCm(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 text-[11px] font-medium mb-1">Quadril (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="108"
                    value={hipCm}
                    onChange={(e) => setHipCm(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 text-[11px] font-medium mb-1">Tórax (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="100"
                    value={chestCm}
                    onChange={(e) => setChestCm(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Observações</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Pesagem em jejum após o banheiro."
                  rows={2}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition"
                >
                  Salvar Pesagem
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
