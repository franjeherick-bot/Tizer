import React from 'react';
import { 
  Syringe, 
  Scale, 
  Droplets, 
  Utensils, 
  Sparkles, 
  TrendingDown, 
  Calendar, 
  Plus, 
  Smile, 
  ArrowRight,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { UserProfile, InjectionLog, WeightLog, SymptomLog, MealItem } from '../types';
import { AiSmartChecklist } from './AiSmartChecklist';

interface DashboardViewProps {
  userProfile: UserProfile;
  injectionLogs: InjectionLog[];
  weightLogs: WeightLog[];
  symptomLogs: SymptomLog[];
  todayMeals: MealItem[];
  waterAmountMl: number;
  onAddWater: (amount: number) => void;
  setActiveTab: (tab: string) => void;
  onOpenLogModal: (type: 'injection' | 'weight' | 'symptom' | 'meal') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  userProfile,
  injectionLogs,
  weightLogs,
  symptomLogs,
  todayMeals,
  waterAmountMl,
  onAddWater,
  setActiveTab,
  onOpenLogModal,
}) => {
  // Calculations
  const latestWeight = weightLogs.length > 0 
    ? weightLogs[weightLogs.length - 1].weightKg 
    : userProfile.initialWeightKg;
  
  const totalWeightLost = (userProfile.initialWeightKg - latestWeight).toFixed(1);
  const remainingWeight = (latestWeight - userProfile.targetWeightKg).toFixed(1);
  const totalWeightToLose = userProfile.initialWeightKg - userProfile.targetWeightKg;
  const progressPercent = Math.min(
    100, 
    Math.max(0, Math.round(((userProfile.initialWeightKg - latestWeight) / totalWeightToLose) * 100))
  );

  // Height in meters for BMI
  const heightM = userProfile.heightCm / 100;
  const currentBmi = (latestWeight / (heightM * heightM)).toFixed(1);
  const initialBmi = (userProfile.initialWeightKg / (heightM * heightM)).toFixed(1);

  // Today's total protein
  const totalProteinToday = todayMeals.reduce((acc, meal) => acc + (meal.proteinG || 0), 0);
  const proteinPercent = Math.min(100, Math.round((totalProteinToday / userProfile.dailyProteinGoalG) * 100));

  // Water percentage
  const waterPercent = Math.min(100, Math.round((waterAmountMl / userProfile.waterGoalMl) * 100));

  // Next injection day calculation
  const lastInjection = injectionLogs.length > 0 ? injectionLogs[injectionLogs.length - 1] : null;
  const dayNames = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const injectionDayName = dayNames[userProfile.injectionDayOfWeek] || 'Sexta-feira';

  // Latest symptom
  const latestSymptom = symptomLogs.length > 0 ? symptomLogs[symptomLogs.length - 1] : null;

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Status Banner */}
      <div className="bg-white border border-teal-200/80 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-teal-800 text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>Tirzepatida {userProfile.currentDoseMg} mg • Tratamento Ativo</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Olá, {userProfile.name}!
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-1 max-w-xl">
            Evolução atual: <strong className="text-teal-700 font-bold">-{totalWeightLost} kg</strong> eliminados desde o início.
          </p>
        </div>
        <div>
          <button
            onClick={() => setActiveTab('ai-assistant')}
            className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition flex items-center space-x-2"
            id="ai-consult-btn"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Assistente de Saúde IA</span>
          </button>
        </div>
      </div>

      {/* AI Smart Checklist & Signal Alerts */}
      <AiSmartChecklist
        userProfile={userProfile}
        injectionLogs={injectionLogs}
        weightLogs={weightLogs}
        symptomLogs={symptomLogs}
        todayMeals={todayMeals}
        waterAmountMl={waterAmountMl}
        onOpenLogModal={onOpenLogModal}
        onAddWater={onAddWater}
        setActiveTab={setActiveTab}
      />

      {/* Main KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Dose & Injection Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-teal-200 transition">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Próxima Injeção</span>
            <div className="p-2 bg-teal-50 text-teal-600 rounded-xl">
              <Syringe className="w-5 h-5" />
            </div>
          </div>
          <div className="text-xl font-bold text-slate-900">
            {injectionDayName}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Dose agendada: <strong className="text-teal-700 font-semibold">{userProfile.currentDoseMg} mg</strong>
          </p>
          {lastInjection && (
            <p className="text-[11px] text-slate-400 mt-2">
              Última dose: {new Date(lastInjection.date).toLocaleDateString('pt-BR')} ({lastInjection.doseMg}mg)
            </p>
          )}
          <button
            onClick={() => onOpenLogModal('injection')}
            className="w-full mt-4 bg-teal-50 hover:bg-teal-100 text-teal-700 font-medium text-xs py-2 rounded-lg transition flex items-center justify-center space-x-1"
            id="log-injection-quick"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registrar Dose Aplicada</span>
          </button>
        </div>

        {/* Weight Loss Progress Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-teal-200 transition">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Perda de Peso Total</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">-{totalWeightLost} kg</span>
            <span className="text-xs text-slate-500 font-medium">({progressPercent}% da meta)</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-3">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-slate-400 mt-2">
            <span>Atual: {latestWeight} kg</span>
            <span>Meta: {userProfile.targetWeightKg} kg</span>
          </div>
          <button
            onClick={() => onOpenLogModal('weight')}
            className="w-full mt-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium text-xs py-2 rounded-lg transition flex items-center justify-center space-x-1"
            id="log-weight-quick"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registrar Pesagem</span>
          </button>
        </div>

        {/* Daily Protein Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-teal-200 transition">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Proteína Hoje</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <Utensils className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{totalProteinToday}g</span>
            <span className="text-xs text-slate-500 font-medium">/ {userProfile.dailyProteinGoalG}g meta</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-3">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                proteinPercent >= 80 ? 'bg-amber-500' : 'bg-amber-400'
              }`}
              style={{ width: `${proteinPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-amber-700 font-medium mt-2">
            ⚠️ Proteína evita perda de massa muscular na Tirzepatida.
          </p>
          <button
            onClick={() => onOpenLogModal('meal')}
            className="w-full mt-2 bg-amber-50 hover:bg-amber-100 text-amber-800 font-medium text-xs py-2 rounded-lg transition flex items-center justify-center space-x-1"
            id="log-meal-quick"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Adicionar Refeição</span>
          </button>
        </div>

        {/* Water Intake Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-teal-200 transition">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Água Hoje</span>
            <div className="p-2 bg-sky-50 text-sky-600 rounded-xl">
              <Droplets className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-slate-900">{(waterAmountMl / 1000).toFixed(2)}L</span>
            <span className="text-xs text-slate-500 font-medium">/ {(userProfile.waterGoalMl / 1000).toFixed(1)}L</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-3">
            <div 
              className="bg-sky-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${waterPercent}%` }}
            />
          </div>
          <div className="flex items-center space-x-2 mt-3">
            <button
              onClick={() => onAddWater(250)}
              className="flex-1 bg-sky-50 hover:bg-sky-100 text-sky-700 font-semibold text-xs py-1.5 rounded-lg border border-sky-200 transition"
              id="quick-water-250"
            >
              +250ml
            </button>
            <button
              onClick={() => onAddWater(500)}
              className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs py-1.5 rounded-lg transition"
              id="quick-water-500"
            >
              +500ml
            </button>
          </div>
        </div>
      </div>

      {/* Secondary Row: Quick Actions & Symptom Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Symptoms & Satiety */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Smile className="w-5 h-5 text-teal-600" />
              <h3 className="font-bold text-slate-900 text-base">Sintomas & Saciedade Recentes</h3>
            </div>
            <button
              onClick={() => setActiveTab('symptoms')}
              className="text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center space-x-1"
            >
              <span>Ver todos</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {latestSymptom ? (
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl space-y-2 border border-slate-100">
                <div className="flex justify-between text-xs text-slate-500 font-medium">
                  <span>Data: {new Date(latestSymptom.date).toLocaleDateString('pt-BR')}</span>
                  <span className="bg-teal-100 text-teal-800 text-[10px] px-2 py-0.5 rounded-full capitalize font-semibold">
                    Humor: {latestSymptom.mood}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-slate-600">Saciedade:</span>
                    <span className="font-bold text-teal-700">{latestSymptom.appetiteSuppression}/5</span>
                  </div>
                  <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-slate-600">Náusea:</span>
                    <span className={`font-bold ${latestSymptom.nausea > 2 ? 'text-amber-600' : 'text-slate-700'}`}>
                      {latestSymptom.nausea}/5
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-slate-600">Constipação:</span>
                    <span className={`font-bold ${latestSymptom.constipation > 2 ? 'text-amber-600' : 'text-slate-700'}`}>
                      {latestSymptom.constipation}/5
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-slate-600">Fadiga:</span>
                    <span className={`font-bold ${latestSymptom.fatigue > 2 ? 'text-amber-600' : 'text-slate-700'}`}>
                      {latestSymptom.fatigue}/5
                    </span>
                  </div>
                </div>
                {latestSymptom.notes && (
                  <p className="text-xs text-slate-600 italic pt-1">
                    "{latestSymptom.notes}"
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4 text-center">Nenhum sintoma registrado hoje.</p>
          )}

          <button
            onClick={() => onOpenLogModal('symptom')}
            className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs py-2.5 rounded-xl transition flex items-center justify-center space-x-1.5"
            id="log-symptom-quick"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Sintomas de Hoje</span>
          </button>
        </div>

        {/* AI Nutri & Workout Feature Banner */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 text-slate-900 flex flex-col justify-between shadow-xs border border-slate-200">
          <div>
            <div className="flex items-center space-x-2 text-teal-700 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>Inteligência Artificial para Tirzepatida</span>
            </div>
            <h3 className="text-lg font-bold mb-1.5 text-slate-900">
              Análise Nutricional & Exercícios Recomendados
            </h3>
            <p className="text-slate-600 text-xs sm:text-sm max-w-xl leading-relaxed">
              Consulte orientações sobre controle de náuseas, ingestão ideal de proteínas e treinos adequados para o seu nível de energia de hoje.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <button
              onClick={() => setActiveTab('ai-assistant')}
              className="bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-teal-200 transition flex items-center justify-between group"
              id="goto-ai-nutrition"
            >
              <div className="flex items-center space-x-2">
                <Utensils className="w-4 h-4 text-teal-600" />
                <span>Analisar Dieta com IA</span>
              </div>
              <ArrowRight className="w-4 h-4 text-teal-600 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setActiveTab('ai-assistant')}
              className="bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-200 transition flex items-center justify-between group"
              id="goto-ai-workout"
            >
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-amber-600" />
                <span>Exercícios para Hoje</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-600 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
