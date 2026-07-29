import React, { useState } from 'react';
import { SmilePlus, AlertTriangle, Plus, HeartPulse, Sparkles, CheckCircle, Info } from 'lucide-react';
import { SymptomLog } from '../types';

interface SymptomTrackerProps {
  symptomLogs: SymptomLog[];
  onAddSymptom: (log: Omit<SymptomLog, 'id'>) => void;
  autoOpenModal?: boolean;
}

export const SymptomTracker: React.FC<SymptomTrackerProps> = ({
  symptomLogs,
  onAddSymptom,
  autoOpenModal,
}) => {
  const [showModal, setShowModal] = useState(false);

  React.useEffect(() => {
    if (autoOpenModal) {
      setShowModal(true);
    }
  }, [autoOpenModal]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [nausea, setNausea] = useState<number>(1);
  const [constipation, setConstipation] = useState<number>(1);
  const [heartburn, setHeartburn] = useState<number>(1);
  const [fatigue, setFatigue] = useState<number>(1);
  const [headache, setHeadache] = useState<number>(1);
  const [appetiteSuppression, setAppetiteSuppression] = useState<number>(4);
  const [mood, setMood] = useState<SymptomLog['mood']>('bom');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSymptom({
      date,
      nausea,
      constipation,
      heartburn,
      fatigue,
      headache,
      appetiteSuppression,
      mood,
      notes,
    });
    setShowModal(false);
    setNotes('');
  };

  const getSeverityBadge = (level: number) => {
    if (level <= 1) return <span className="bg-slate-100 text-slate-700 text-xs px-2.5 py-0.5 rounded font-semibold">Nenhum (1/5)</span>;
    if (level === 2) return <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 rounded font-semibold">Leve (2/5)</span>;
    if (level === 3) return <span className="bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded font-semibold">Moderado (3/5)</span>;
    if (level === 4) return <span className="bg-orange-100 text-orange-800 text-xs px-2.5 py-0.5 rounded font-bold">Intenso (4/5)</span>;
    return <span className="bg-rose-100 text-rose-800 text-xs px-2.5 py-0.5 rounded font-bold">Muito Severo (5/5)</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <SmilePlus className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-bold text-slate-900">Monitor de Sintomas & Saciedade</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Registre os efeitos colaterais diários e o nível de supressão do apetite para ajustar seu plano alimentar e dose.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition flex items-center space-x-2"
          id="btn-new-symptom"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Sintomas de Hoje</span>
        </button>
      </div>

      {/* Practical GLP-1 Side Effect Management Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-xs">
          <div className="flex items-center space-x-2 text-amber-900 font-bold text-sm mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Alívio da Náusea</span>
          </div>
          <ul className="space-y-1.5 text-amber-950">
            <li>• Coma refeições bem pequenas e mastigue devagar.</li>
            <li>• Beba chá de hortelã ou gengibre fresco.</li>
            <li>• Evite alimentos gordurosos, ultraprocessados e fritos.</li>
            <li>• Pare de comer no primeiro sinal de saciedade.</li>
          </ul>
        </div>

        <div className="bg-sky-50/70 border border-sky-200/80 rounded-2xl p-4 text-xs">
          <div className="flex items-center space-x-2 text-sky-900 font-bold text-sm mb-2">
            <Info className="w-4 h-4 text-sky-600" />
            <span>Prevenção da Constipação</span>
          </div>
          <ul className="space-y-1.5 text-sky-950">
            <li>• Meta obrigatória de 2.5L de água diariamente.</li>
            <li>• Adicione psyllium ou semente de chia nas refeições.</li>
            <li>• Consuma vegetais de folhas verdes e ameixa seca.</li>
            <li>• Mantenha caminhadas leves para estimular o intestino.</li>
          </ul>
        </div>

        <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-4 text-xs">
          <div className="flex items-center space-x-2 text-indigo-900 font-bold text-sm mb-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>Controle da Azia & Refluxo</span>
          </div>
          <ul className="space-y-1.5 text-indigo-950">
            <li>• Evite deitar nos primeiros 120 minutos após comer.</li>
            <li>• Reduza pimentas, café em excesso e molho de tomate.</li>
            <li>• Dê preferência a caldos leves e proteínas grelhadas.</li>
          </ul>
        </div>
      </div>

      {/* Symptom Logs List */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 mb-4">Histórico de Sintomas Relatados</h3>

        {symptomLogs.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">Nenhum registro de sintomas até o momento.</p>
        ) : (
          <div className="space-y-4">
            {symptomLogs.slice().reverse().map((log) => (
              <div key={log.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-200/60 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {new Date(log.date).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}
                    </span>
                    <span className="bg-purple-100 text-purple-800 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">
                      Humor: {log.mood}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    Saciedade: <strong className="text-teal-700 font-bold">{log.appetiteSuppression}/5</strong> (Sem fome)
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  <div className="p-2 bg-white rounded-lg border border-slate-100">
                    <span className="text-slate-500 block text-[11px]">Náusea</span>
                    {getSeverityBadge(log.nausea)}
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-100">
                    <span className="text-slate-500 block text-[11px]">Constipação</span>
                    {getSeverityBadge(log.constipation)}
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-100">
                    <span className="text-slate-500 block text-[11px]">Azia/Refluxo</span>
                    {getSeverityBadge(log.heartburn)}
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-100">
                    <span className="text-slate-500 block text-[11px]">Fadiga</span>
                    {getSeverityBadge(log.fatigue)}
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-100">
                    <span className="text-slate-500 block text-[11px]">Dor de Cabeça</span>
                    {getSeverityBadge(log.headache)}
                  </div>
                </div>

                {log.notes && (
                  <div className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-100 italic">
                    "{log.notes}"
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Add Symptom */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900">Registrar Efeitos Colaterais & Saciedade</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Data</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900 focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>

              {/* Appetite Suppression */}
              <div className="bg-teal-50/60 p-3 rounded-xl border border-teal-100">
                <label className="block text-teal-900 font-bold mb-1">Nível de Saciedade / Redução de Apetite (1 a 5)</label>
                <p className="text-[11px] text-teal-700 mb-2">1 = Com fome normal | 5 = Zero fome / saciedade máxima</p>
                <div className="flex justify-between items-center gap-2">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setAppetiteSuppression(lvl)}
                      className={`flex-1 py-2 rounded-lg font-bold transition ${
                        appetiteSuppression === lvl
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'bg-white border border-teal-200 text-teal-800 hover:bg-teal-100'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Side Effects Intensity Grid */}
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-800 border-b pb-1">Intensidade dos Sintomas (1 = Nenhum, 5 = Severo)</h4>

                {/* Nausea */}
                <div className="flex justify-between items-center">
                  <span className="text-slate-700 font-medium w-28">Náusea:</span>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setNausea(v)}
                        className={`w-8 h-8 rounded-lg font-bold text-xs ${
                          nausea === v ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Constipation */}
                <div className="flex justify-between items-center">
                  <span className="text-slate-700 font-medium w-28">Constipação:</span>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setConstipation(v)}
                        className={`w-8 h-8 rounded-lg font-bold text-xs ${
                          constipation === v ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Heartburn */}
                <div className="flex justify-between items-center">
                  <span className="text-slate-700 font-medium w-28">Azia / Refluxo:</span>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setHeartburn(v)}
                        className={`w-8 h-8 rounded-lg font-bold text-xs ${
                          heartburn === v ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fatigue */}
                <div className="flex justify-between items-center">
                  <span className="text-slate-700 font-medium w-28">Fadiga:</span>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setFatigue(v)}
                        className={`w-8 h-8 rounded-lg font-bold text-xs ${
                          fatigue === v ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Headache */}
                <div className="flex justify-between items-center">
                  <span className="text-slate-700 font-medium w-28">Dor de Cabeça:</span>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setHeadache(v)}
                        className={`w-8 h-8 rounded-lg font-bold text-xs ${
                          headache === v ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Humor do Dia</label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value as SymptomLog['mood'])}
                  className="w-full border border-slate-300 rounded-lg p-2 text-slate-900 focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  <option value="otimo">😄 Ótimo / Disposto</option>
                  <option value="bom">🙂 Bom / Tranquilo</option>
                  <option value="neutro">😐 Neutro</option>
                  <option value="baixo">🙁 Baixa Energia</option>
                  <option value="ruim">😫 Ruim / Mal-estar</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Observações Adicionais</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Tive um pouco de refluxo após o jantar pesado."
                  rows={2}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-purple-500 outline-none"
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
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition"
                >
                  Salvar Sintomas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
