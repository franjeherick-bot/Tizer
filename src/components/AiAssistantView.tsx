import React, { useState } from 'react';
import { 
  Sparkles, 
  Utensils, 
  Zap, 
  MessageSquare, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Dumbbell, 
  Send, 
  ShieldCheck,
  RefreshCw,
  ChefHat
} from 'lucide-react';
import { 
  UserProfile, 
  MealItem, 
  WeightLog, 
  SymptomLog, 
  AINutritionAnalysis, 
  AIWorkoutPlan 
} from '../types';

interface AiAssistantViewProps {
  userProfile: UserProfile;
  todayMeals: MealItem[];
  weightLogs: WeightLog[];
  symptomLogs: SymptomLog[];
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  userProfile,
  todayMeals,
  weightLogs,
  symptomLogs,
}) => {
  const [subTab, setSubTab] = useState<'nutrition' | 'workout' | 'chat'>('nutrition');

  // Nutrition State
  const [nutritionAnalysis, setNutritionAnalysis] = useState<AINutritionAnalysis | null>(null);
  const [loadingNutrition, setLoadingNutrition] = useState(false);
  const [nutritionError, setNutritionError] = useState('');

  // Workout State
  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [workoutPlan, setWorkoutPlan] = useState<AIWorkoutPlan | null>(null);
  const [loadingWorkout, setLoadingWorkout] = useState(false);
  const [workoutError, setWorkoutError] = useState('');

  // Chat State
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    {
      role: 'assistant',
      text: `Olá, ${userProfile.name}! Sou seu assistente de IA especialista em acompanhamento do tratamento com Tirzepatida. Em que posso te ajudar hoje sobre alimentação, injeções ou efeitos colaterais?`,
    },
  ]);
  const [inputChat, setInputChat] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);

  // Analyze Nutrition Call
  const handleAnalyzeNutrition = async () => {
    setLoadingNutrition(true);
    setNutritionError('');
    try {
      const response = await fetch('/api/ai/analyze-nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meals: todayMeals,
          weightLogs,
          symptomLogs,
          userProfile,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro ao realizar análise.');
      }

      const data = await response.json();
      setNutritionAnalysis(data);
    } catch (err: any) {
      setNutritionError(err.message || 'Ocorreu um erro ao comunicar com a IA.');
    } finally {
      setLoadingNutrition(false);
    }
  };

  // Suggest Workout Call
  const handleSuggestWorkout = async () => {
    setLoadingWorkout(true);
    setWorkoutError('');
    try {
      const latestSymptom = symptomLogs.length > 0 ? symptomLogs[symptomLogs.length - 1] : null;
      const response = await fetch('/api/ai/suggest-workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          energyLevel,
          symptoms: latestSymptom,
          userProfile,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Erro ao gerar treino.');
      }

      const data = await response.json();
      setWorkoutPlan(data);
    } catch (err: any) {
      setWorkoutError(err.message || 'Ocorreu um erro ao gerar sugestões de treino.');
    } finally {
      setLoadingWorkout(false);
    }
  };

  // Chat Submit
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputChat.trim() || loadingChat) return;

    const userText = inputChat;
    setInputChat('');
    const newHistory = [...chatMessages, { role: 'user' as const, text: userText }];
    setChatMessages(newHistory);
    setLoadingChat(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          conversationHistory: newHistory.slice(0, -1),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro no chat');
      }

      setChatMessages((prev) => [...prev, { role: 'assistant', text: data.text }]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Desculpe, não consegui obter a resposta agora. Tente novamente em instantes.' },
      ]);
    } finally {
      setLoadingChat(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 rounded-2xl p-6 text-white shadow-md border border-teal-800/60">
        <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Inteligência Artificial em Saúde & GLP-1</span>
        </div>
        <h2 className="text-2xl font-bold">Assistente IA de Nutrição & Exercícios</h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
          Análise completa dos seus padrões alimentares, orientações nutricionais específicas para prevenir perda muscular com Tirzepatida e treinos ajustados ao seu nível diário de energia.
        </p>

        {/* Sub-tabs selector */}
        <div className="flex space-x-2 mt-6 overflow-x-auto no-scrollbar pt-2">
          <button
            onClick={() => setSubTab('nutrition')}
            className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition flex items-center space-x-2 ${
              subTab === 'nutrition'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
            }`}
            id="subtab-nutrition"
          >
            <Utensils className="w-4 h-4" />
            <span>Análise Nutricional IA</span>
          </button>

          <button
            onClick={() => setSubTab('workout')}
            className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition flex items-center space-x-2 ${
              subTab === 'workout'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
            }`}
            id="subtab-workout"
          >
            <Zap className="w-4 h-4" />
            <span>Exercícios por Nível de Energia</span>
          </button>

          <button
            onClick={() => setSubTab('chat')}
            className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition flex items-center space-x-2 ${
              subTab === 'chat'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
            }`}
            id="subtab-chat"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat de Dúvidas TirzeTrack</span>
          </button>
        </div>
      </div>

      {/* SUBTAB 1: NUTRITION ANALYSIS */}
      {subTab === 'nutrition' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="font-bold text-slate-900 text-lg flex items-center space-x-2">
                  <ChefHat className="w-5 h-5 text-amber-600" />
                  <span>Análise de Padrões Alimentares & Ajustes Focados em Tirzepatida</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  A IA lerá suas refeições de hoje, pesagens e histórico de sintomas para recomendar ajustes nutricionais perfeitos.
                </p>
              </div>

              <button
                onClick={handleAnalyzeNutrition}
                disabled={loadingNutrition}
                className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-xs transition flex items-center space-x-2 flex-shrink-0"
                id="btn-run-nutrition-ai"
              >
                {loadingNutrition ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Analisando Refeições...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Gerar Análise Nutricional</span>
                  </>
                )}
              </button>
            </div>

            {nutritionError && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{nutritionError}</span>
              </div>
            )}
          </div>

          {/* Results Display */}
          {nutritionAnalysis && (
            <div className="space-y-6">
              {/* Overall Assessment */}
              <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-6 text-slate-900 space-y-2">
                <h4 className="font-bold text-amber-900 text-base flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                  <span>Avaliação Geral do Nutricionista IA</span>
                </h4>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                  {nutritionAnalysis.overallAssessment}
                </p>
              </div>

              {/* Grid: Positives & Adjustments */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Positive Points */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
                  <h4 className="font-bold text-emerald-800 text-sm uppercase tracking-wider flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Pontos Positivos Identificados</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {nutritionAnalysis.positivePoints.map((item, idx) => (
                      <li key={idx} className="flex items-start space-x-2 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                        <span className="font-bold text-emerald-700">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Adjustments Needed */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
                  <h4 className="font-bold text-teal-800 text-sm uppercase tracking-wider flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-teal-600" />
                    <span>Ajustes Nutricionais Recomendados</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {nutritionAnalysis.nutritionalAdjustments.map((item, idx) => (
                      <li key={idx} className="flex items-start space-x-2 bg-teal-50/50 p-2.5 rounded-lg border border-teal-100">
                        <span className="font-bold text-teal-700">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Suggested Meals for GLP-1 */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h4 className="font-bold text-slate-900 text-base">
                  Sugestões de Refeições Fáceis de Digerir & Proteicas
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {nutritionAnalysis.suggestedMeals.map((meal, idx) => (
                    <div key={idx} className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
                      <div className="flex justify-between items-center">
                        <h5 className="font-bold text-slate-900 text-sm">{meal.mealName}</h5>
                        <span className="bg-amber-100 text-amber-900 font-bold text-[10px] px-2 py-0.5 rounded-full">
                          {meal.approxProteinG}g proteína
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{meal.description}</p>
                      <div className="pt-2 border-t border-slate-200 text-[11px] text-teal-800 font-medium">
                        💡 {meal.whyGoodForTirzepatide}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Symptom Precautions */}
              {nutritionAnalysis.symptomPrecautions.length > 0 && (
                <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-6 text-purple-950 space-y-2">
                  <h4 className="font-bold text-purple-900 text-sm flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-purple-700" />
                    <span>Cuidados com Sintomas & Efeitos Colaterais</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs">
                    {nutritionAnalysis.symptomPrecautions.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: WORKOUT BY ENERGY LEVEL */}
      {subTab === 'workout' && (
        <div className="space-y-6">
          {/* Energy Level Input Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h3 className="font-bold text-slate-900 text-lg flex items-center space-x-2">
                <Dumbbell className="w-5 h-5 text-amber-600" />
                <span>Sugestão de Exercícios pelo Seu Nível de Energia de Hoje</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                A resposta à Tirzepatida varia dia a dia. Selecione abaixo como você está se sentindo hoje para a IA criar um treino seguro.
              </p>
            </div>

            {/* Energy Buttons */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                Como está seu nível de energia hoje?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {[
                  { lvl: 1, label: '1 - Exausto', desc: 'Náusea ou cansaço intenso', color: 'border-rose-200 hover:bg-rose-50' },
                  { lvl: 2, label: '2 - Baixo', desc: 'Corpo pesado, leve indisposição', color: 'border-orange-200 hover:bg-orange-50' },
                  { lvl: 3, label: '3 - Moderado', desc: 'Disposição normal/adequada', color: 'border-amber-200 hover:bg-amber-50' },
                  { lvl: 4, label: '4 - Elevado', desc: 'Boa energia, sem sintomas', color: 'border-teal-200 hover:bg-teal-50' },
                  { lvl: 5, label: '5 - Excelente', desc: 'Pronto para treino forte', color: 'border-emerald-200 hover:bg-emerald-50' },
                ].map((item) => (
                  <button
                    key={item.lvl}
                    type="button"
                    onClick={() => setEnergyLevel(item.lvl)}
                    className={`p-3 rounded-xl border text-left transition ${
                      energyLevel === item.lvl
                        ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold shadow-sm'
                        : `bg-white text-slate-700 ${item.color}`
                    }`}
                  >
                    <div className="text-sm font-bold">{item.label}</div>
                    <div className="text-[11px] opacity-80 mt-1 leading-tight">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSuggestWorkout}
                disabled={loadingWorkout}
                className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl shadow-xs transition flex items-center space-x-2"
                id="btn-generate-workout"
              >
                {loadingWorkout ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Montando Treino Adaptado...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>Gerar Treino Recomendado</span>
                  </>
                )}
              </button>
            </div>

            {workoutError && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{workoutError}</span>
              </div>
            )}
          </div>

          {/* Workout Output Display */}
          {workoutPlan && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white rounded-2xl p-6 shadow-md space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="bg-amber-400 text-slate-950 font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                    Intensidade: {workoutPlan.intensity} • {workoutPlan.durationMinutes} minutos
                  </span>
                  <span className="text-xs text-teal-200">Energia: {workoutPlan.energyLevelLabel}</span>
                </div>
                <h4 className="text-2xl font-bold">{workoutPlan.suggestedWorkoutTitle}</h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {workoutPlan.summary}
                </p>
              </div>

              {/* Exercises List */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <h4 className="font-bold text-slate-900 text-base">Exercícios Sugeridos</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {workoutPlan.exercises.map((ex, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-900 text-sm">{i + 1}. {ex.name}</span>
                        <span className="bg-teal-100 text-teal-800 font-bold text-xs px-2.5 py-0.5 rounded-full">
                          {ex.repsOrDuration}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 pt-1">{ex.instructions}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* GLP-1 Safety Advice & Hydration Tip */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 text-sky-950 space-y-1">
                  <strong className="font-bold text-sky-900 block text-sm">💡 Dica de Hidratação para o Treino:</strong>
                  <p>{workoutPlan.hydrationTip}</p>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-amber-950 space-y-1">
                  <strong className="font-bold text-amber-900 block text-sm">🛡️ Cuidado de Segurança GLP-1:</strong>
                  <p>{workoutPlan.glp1SafetyAdvice}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: CHAT ASSISTANT */}
      {subTab === 'chat' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-[600px]">
          {/* Chat Header */}
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
                IA
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Chat de Dúvidas TirzeTrack</h3>
                <p className="text-[11px] text-slate-500">Pergunte sobre injeções, sintomas, alimentos ou doses</p>
              </div>
            </div>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              Online
            </span>
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-md p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-teal-600 text-white rounded-tr-none shadow-xs'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none shadow-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loadingChat && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none flex items-center space-x-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                  <span>TirzeTrack IA digitando...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="p-2 bg-white border-t border-slate-100 flex gap-2 overflow-x-auto no-scrollbar">
            {[
              'O que comer no dia da injeção?',
              'Como aliviar enjoo matinal?',
              'Como bater a meta de proteínas sem fome?',
              'Posso mudar o local da injeção?',
            ].map((q, i) => (
              <button
                key={i}
                onClick={() => setInputChat(q)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-3 py-1.5 rounded-full whitespace-nowrap transition"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Form */}
          <form onSubmit={handleSendChat} className="p-3 bg-white border-t border-slate-200 flex space-x-2">
            <input
              type="text"
              placeholder="Digite sua dúvida sobre a Tirzepatida..."
              value={inputChat}
              onChange={(e) => setInputChat(e.target.value)}
              className="flex-1 border border-slate-300 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-teal-500 outline-none"
            />
            <button
              type="submit"
              disabled={loadingChat || !inputChat.trim()}
              className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white font-bold p-2.5 rounded-xl transition flex items-center justify-center"
              id="send-chat-btn"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
