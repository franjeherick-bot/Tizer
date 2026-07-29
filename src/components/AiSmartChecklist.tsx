import React, { useState } from 'react';
import { Sparkles, AlertCircle, CheckCircle2, ArrowRight, RefreshCw, Syringe, Scale, Droplets, Utensils, Smile } from 'lucide-react';
import { UserProfile, InjectionLog, WeightLog, SymptomLog, MealItem } from '../types';

interface AiSmartChecklistProps {
  userProfile: UserProfile;
  injectionLogs: InjectionLog[];
  weightLogs: WeightLog[];
  symptomLogs: SymptomLog[];
  todayMeals: MealItem[];
  waterAmountMl: number;
  onOpenLogModal: (type: 'injection' | 'weight' | 'symptom' | 'meal') => void;
  onAddWater: (amount: number) => void;
  setActiveTab: (tab: string) => void;
}

export const AiSmartChecklist: React.FC<AiSmartChecklistProps> = ({
  userProfile,
  injectionLogs,
  weightLogs,
  symptomLogs,
  todayMeals,
  waterAmountMl,
  onOpenLogModal,
  onAddWater,
  setActiveTab,
}) => {
  const [loadingAiTip, setLoadingAiTip] = useState(false);
  const [aiTipText, setAiTipText] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const dayOfWeek = new Date().getDay();

  // Calculate missing items & smart alerts
  const itemsToFill: Array<{
    id: string;
    title: string;
    description: string;
    severity: 'high' | 'medium' | 'low';
    icon: any;
    actionLabel: string;
    onAction: () => void;
  }> = [];

  // 1. Water Intake Check
  const waterGoal = userProfile.waterGoalMl || 2500;
  if (waterAmountMl < waterGoal * 0.5) {
    itemsToFill.push({
      id: 'water',
      title: 'Hidratação Baixa Hoje',
      description: `Você bebeu apenas ${(waterAmountMl / 1000).toFixed(2)}L dos ${(waterGoal / 1000).toFixed(1)}L recomendados. Hidratação previne constipação e enxaqueca na Tirzepatida.`,
      severity: 'high',
      icon: Droplets,
      actionLabel: '+500ml Água',
      onAction: () => onAddWater(500),
    });
  }

  // 2. Meal & Protein Check
  const totalProtein = todayMeals.reduce((sum, m) => sum + (m.proteinG || 0), 0);
  if (todayMeals.length === 0) {
    itemsToFill.push({
      id: 'meals_empty',
      title: 'Nenhuma Refeição Registrada Hoje',
      description: 'Lance suas refeições para acompanhar as proteínas e evitar perda muscular.',
      severity: 'medium',
      icon: Utensils,
      actionLabel: 'Lançar Refeição',
      onAction: () => onOpenLogModal('meal'),
    });
  } else if (totalProtein < userProfile.dailyProteinGoalG * 0.6) {
    itemsToFill.push({
      id: 'protein_low',
      title: 'Meta de Proteína Pendente',
      description: `Consumiu ${totalProtein}g de ${userProfile.dailyProteinGoalG}g. Adicione uma fonte de proteína magra.`,
      severity: 'high',
      icon: Utensils,
      actionLabel: 'Adicionar Proteína',
      onAction: () => onOpenLogModal('meal'),
    });
  }

  // 3. Symptoms Log Check
  const hasLoggedSymptomToday = symptomLogs.some((s) => s.date === todayStr);
  if (!hasLoggedSymptomToday) {
    itemsToFill.push({
      id: 'symptoms',
      title: 'Nível de Saciedade & Sintomas de Hoje',
      description: 'Como está seu apetite e digestão hoje? Registre em poucos segundos.',
      severity: 'medium',
      icon: Smile,
      actionLabel: 'Registrar Sintomas',
      onAction: () => onOpenLogModal('symptom'),
    });
  }

  // 4. Weight Log Check (If no weight in last 5 days)
  const lastWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1] : null;
  const daysSinceWeight = lastWeight
    ? Math.floor((new Date().getTime() - new Date(lastWeight.date).getTime()) / (1000 * 3600 * 24))
    : 99;

  if (daysSinceWeight >= 5) {
    itemsToFill.push({
      id: 'weight',
      title: 'Pesagem Semanal Pendente',
      description: daysSinceWeight === 99 
        ? 'Cadastre sua primeira pesagem para gerar o gráfico de evolução.'
        : `Sua última pesagem foi há ${daysSinceWeight} dias. Que tal se pesar hoje?`,
      severity: 'medium',
      icon: Scale,
      actionLabel: 'Registrar Peso',
      onAction: () => onOpenLogModal('weight'),
    });
  }

  // 5. Injection Check (If today is injection day and not recorded)
  const isInjectionDay = dayOfWeek === userProfile.injectionDayOfWeek;
  const lastInj = injectionLogs.length > 0 ? injectionLogs[injectionLogs.length - 1] : null;
  const hasLoggedInjToday = lastInj && lastInj.date === todayStr;

  if (isInjectionDay && !hasLoggedInjToday) {
    itemsToFill.push({
      id: 'injection',
      title: 'Dia da Injeção de Tirzepatida!',
      description: `Hoje é o seu dia programado para aplicação da dose de ${userProfile.currentDoseMg}mg.`,
      severity: 'high',
      icon: Syringe,
      actionLabel: 'Registrar Aplicação',
      onAction: () => onOpenLogModal('injection'),
    });
  }

  // Fetch contextual AI tip
  const handleFetchAiTip = async () => {
    setLoadingAiTip(true);
    setAiTipText(null);
    try {
      const missingSummary = itemsToFill.map(i => i.title).join(', ');
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Dê uma dica rápida, motivadora e direta (máximo 3 frases) para o paciente ${userProfile.name} em tratamento com Tirzepatida (${userProfile.currentDoseMg}mg). Situação de hoje: Consumo de proteína=${totalProtein}g/${userProfile.dailyProteinGoalG}g, Água=${waterAmountMl}ml/${userProfile.waterGoalMl}ml. Itens pendentes: ${missingSummary || 'Tudo em dia!'}`,
        }),
      });
      const data = await response.json();
      setAiTipText(data.text || 'Mantenha o foco na hidratação e no consumo adequado de proteínas para proteger a sua massa muscular!');
    } catch (err) {
      setAiTipText('Dica IA: Beba um copo de água agora e priorize proteínas magras na sua próxima refeição para manter a energia e saciedade!');
    } finally {
      setLoadingAiTip(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900 flex items-center space-x-2">
              <span>Lembretes & Ações Recomendadas</span>
              {itemsToFill.length > 0 && (
                <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">
                  {itemsToFill.length} pendente{itemsToFill.length > 1 ? 's' : ''}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500">
              Checklist diário para garantir os melhores resultados com a Tirzepatida.
            </p>
          </div>
        </div>

        <button
          onClick={handleFetchAiTip}
          disabled={loadingAiTip}
          className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center justify-center space-x-1.5 disabled:opacity-50"
          id="btn-quick-ai-tip"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-amber-700 ${loadingAiTip ? 'animate-spin' : ''}`} />
          <span>{loadingAiTip ? 'Gerando Dica...' : 'Dica Rápida da IA'}</span>
        </button>
      </div>

      {/* AI Tip Bubble if generated */}
      {aiTipText && (
        <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed flex items-start space-x-2.5">
          <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-900 block mb-0.5">Dica da IA para Hoje:</span>
            <p>{aiTipText}</p>
          </div>
        </div>
      )}

      {/* Checklist items to fill */}
      {itemsToFill.length > 0 ? (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {itemsToFill.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                    item.severity === 'high'
                      ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                      : 'bg-slate-50 border-slate-200/80 text-slate-800'
                  }`}
                >
                  <div className="flex items-start space-x-2.5">
                    <div className={`p-1.5 rounded-lg mt-0.5 ${
                      item.severity === 'high' ? 'bg-rose-100 text-rose-700' : 'bg-teal-100 text-teal-700'
                    }`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{item.title}</h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-snug">{item.description}</p>
                    </div>
                  </div>

                  <button
                    onClick={item.onAction}
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition whitespace-nowrap flex items-center space-x-1 flex-shrink-0 shadow-xs"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center space-x-3 text-emerald-900 text-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <div>
            <span className="font-bold text-slate-900 block">Tudo preenchido com sucesso hoje! 🎉</span>
            <span>Seus registros de água, refeições e dia a dia estão em dia. Excelente trabalho!</span>
          </div>
        </div>
      )}
    </div>
  );
};
