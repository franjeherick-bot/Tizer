import React, { useState } from 'react';
import { Syringe, Calendar, Plus, MapPin, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { InjectionLog, InjectionSite, UserProfile } from '../types';

interface InjectionTrackerProps {
  injectionLogs: InjectionLog[];
  userProfile: UserProfile;
  onAddInjection: (log: Omit<InjectionLog, 'id'>) => void;
  autoOpenModal?: boolean;
}

const siteLabels: Record<InjectionSite, string> = {
  abdomen_left: 'Abdômen Lado Esquerdo',
  abdomen_right: 'Abdômen Lado Direito',
  thigh_left: 'Coxa Esquerda',
  thigh_right: 'Coxa Direita',
  arm_left: 'Braço Esquerdo',
  arm_right: 'Braço Direito',
};

const doseProgression = [2.5, 5.0, 7.5, 10.0, 12.5, 15.0];

export const InjectionTracker: React.FC<InjectionTrackerProps> = ({
  injectionLogs,
  userProfile,
  onAddInjection,
  autoOpenModal,
}) => {
  const [showModal, setShowModal] = useState(false);

  React.useEffect(() => {
    if (autoOpenModal) {
      setShowModal(true);
    }
  }, [autoOpenModal]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('08:30');
  const [doseMg, setDoseMg] = useState<number>(userProfile.currentDoseMg);
  const [site, setSite] = useState<InjectionSite>('abdomen_right');
  const [notes, setNotes] = useState('');

  const lastInjection = injectionLogs.length > 0 ? injectionLogs[injectionLogs.length - 1] : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddInjection({
      date,
      time,
      doseMg: Number(doseMg),
      site,
      notes,
    });
    setShowModal(false);
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Syringe className="w-6 h-6 text-teal-600" />
            <h2 className="text-xl font-bold text-slate-900">Registro de Injeções & Dose</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Acompanhe o dia de aplicação da Tirzepatida, promova a rotação de locais e evite reações na pele.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition flex items-center space-x-2"
          id="btn-new-injection"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Injeção</span>
        </button>
      </div>

      {/* Titration Timeline & Rotation Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Titration Steps Card */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center space-x-2">
            <span>Progressão de Dose (Titulação Tirzepatida)</span>
          </h3>
          <p className="text-xs text-slate-500 mb-6">
            O protocolo padrão de escalonamento inicia em 2.5mg (mínimo de 4 semanas) e avança progressivamente conforme orientação médica.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
            {doseProgression.map((dose) => {
              const isCurrent = userProfile.currentDoseMg === dose;
              const isPast = userProfile.currentDoseMg > dose;
              return (
                <div
                  key={dose}
                  className={`p-3 rounded-xl text-center border transition ${
                    isCurrent
                      ? 'bg-teal-600 text-white border-teal-600 font-bold shadow-xs'
                      : isPast
                      ? 'bg-teal-50 text-teal-800 border-teal-200 font-medium'
                      : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  <div className="text-xl font-black">{dose}</div>
                  <div className="text-xs uppercase font-bold mt-0.5">mg</div>
                  {isCurrent && (
                    <span className="inline-block bg-white text-teal-800 text-xs px-2 py-0.5 rounded-full font-bold mt-1">
                      Atual
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-teal-50/70 rounded-xl border border-teal-100 text-xs text-teal-900 flex items-start space-x-3">
            <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block text-teal-950">Dica de Aplicação:</strong>
              Aplique no mesmo dia da semana (ex: todas as sextas-feiras). Mantenha a medicação refrigerada entre 2°C e 8°C antes do uso. Deixe a caneta fora da geladeira por 15-30 minutos para amenizar o desconforto na aplicação.
            </div>
          </div>
        </div>

        {/* Rotation Map Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-teal-600" />
              <span>Rotação do Local de Aplicação</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Alterne o local de injeção a cada semana para prevenir lipohipertrofia e dor local.
            </p>

            {lastInjection ? (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mb-4">
                <span className="text-[11px] text-slate-400 font-medium block">Último Local Utilizado:</span>
                <strong className="text-sm font-bold text-teal-700 block mt-0.5">
                  {siteLabels[lastInjection.site] || lastInjection.site}
                </strong>
                <span className="text-[11px] text-slate-500 block">
                  em {new Date(lastInjection.date).toLocaleDateString('pt-BR')}
                </span>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-400 mb-4">
                Nenhum local cadastrado ainda.
              </div>
            )}
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600">
            <strong className="font-semibold text-slate-800 block mb-1">Locais Recomendados:</strong>
            <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px]">
              <li>Abdômen (pelo menos 5 cm do umbigo)</li>
              <li>Parte anterior/frontal das coxas</li>
              <li>Parte posterior do braço (com ajuda)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Injection Logs Table / Cards */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 mb-4">Histórico de Injeções</h3>

        {injectionLogs.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">Nenhuma injeção registrada ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase text-[11px]">
                  <th className="py-3 px-4">Data & Hora</th>
                  <th className="py-3 px-4">Dose</th>
                  <th className="py-3 px-4">Local de Aplicação</th>
                  <th className="py-3 px-4">Observações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {injectionLogs.slice().reverse().map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {new Date(log.date).toLocaleDateString('pt-BR')} às {log.time}
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-teal-100 text-teal-800 font-bold px-2.5 py-1 rounded-full text-xs">
                        {log.doseMg} mg
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      <span className="bg-slate-100 text-slate-800 font-medium px-2 py-0.5 rounded text-xs">
                        {siteLabels[log.site] || log.site}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 italic max-w-xs truncate">
                      {log.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Add Injection */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Registrar Aplicação de Tirzepatida</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Data</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Horário</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Dose Aplicada (mg)</label>
                <select
                  value={doseMg}
                  onChange={(e) => setDoseMg(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                >
                  <option value={2.5}>2.5 mg (Inicial / Adaptação)</option>
                  <option value={5.0}>5.0 mg</option>
                  <option value={7.5}>7.5 mg</option>
                  <option value={10.0}>10.0 mg</option>
                  <option value={12.5}>12.5 mg</option>
                  <option value={15.0}>15.0 mg (Dose Máxima)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Local da Aplicação</label>
                <select
                  value={site}
                  onChange={(e) => setSite(e.target.value as InjectionSite)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
                >
                  {Object.entries(siteLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Observações / Reações</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Aplicação indolor na coxa. Leve sensibilidade no local."
                  rows={2}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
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
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg transition"
                >
                  Salvar Injeção
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
