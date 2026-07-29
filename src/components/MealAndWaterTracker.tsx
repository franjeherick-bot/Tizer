import React, { useState } from 'react';
import { 
  Droplets, 
  UtensilsCrossed, 
  Plus, 
  Trash2, 
  Coffee, 
  Sun, 
  Moon, 
  Apple, 
  Flame, 
  ShieldAlert,
  CheckCircle2,
  Sparkles,
  Loader2
} from 'lucide-react';
import { MealItem, UserProfile } from '../types';

interface MealAndWaterTrackerProps {
  todayMeals: MealItem[];
  waterAmountMl: number;
  userProfile: UserProfile;
  onAddMeal: (meal: Omit<MealItem, 'id'>) => void;
  onDeleteMeal: (id: string) => void;
  onAddWater: (amountMl: number) => void;
  onResetWater: () => void;
  autoOpenModal?: boolean;
}

const mealCategoryLabels = {
  breakfast: { label: 'Café da Manhã', icon: Coffee, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  lunch: { label: 'Almoço', icon: Sun, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  dinner: { label: 'Jantar', icon: Moon, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
  snack: { label: 'Lanches & Snacks', icon: Apple, color: 'text-rose-600 bg-rose-50 border-rose-200' },
};

export const MealAndWaterTracker: React.FC<MealAndWaterTrackerProps> = ({
  todayMeals,
  waterAmountMl,
  userProfile,
  onAddMeal,
  onDeleteMeal,
  onAddWater,
  onResetWater,
  autoOpenModal,
}) => {
  const [showMealModal, setShowMealModal] = useState(false);

  React.useEffect(() => {
    if (autoOpenModal) {
      setShowMealModal(true);
    }
  }, [autoOpenModal]);
  const [category, setCategory] = useState<MealItem['category']>('breakfast');
  const [name, setName] = useState('');
  const [time, setTime] = useState(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
  const [calories, setCalories] = useState<string>('');
  const [proteinG, setProteinG] = useState<string>('');
  const [carbsG, setCarbsG] = useState<string>('');
  const [fatsG, setFatsG] = useState<string>('');
  const [notes, setNotes] = useState('');

  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);

  // Daily Totals
  const totalCalories = todayMeals.reduce((sum, m) => sum + (m.calories || 0), 0);
  const totalProtein = todayMeals.reduce((sum, m) => sum + (m.proteinG || 0), 0);
  const totalCarbs = todayMeals.reduce((sum, m) => sum + (m.carbsG || 0), 0);
  const totalFats = todayMeals.reduce((sum, m) => sum + (m.fatsG || 0), 0);

  const proteinGoal = userProfile.dailyProteinGoalG || 90;
  const proteinPercent = Math.min(100, Math.round((totalProtein / proteinGoal) * 100));

  const waterGoal = userProfile.waterGoalMl || 2500;
  const waterPercent = Math.min(100, Math.round((waterAmountMl / waterGoal) * 100));

  const handleMealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    let finalCal = calories ? parseInt(calories) : 0;
    let finalProt = proteinG ? parseFloat(proteinG) : 0;
    let finalCarb = carbsG ? parseFloat(carbsG) : 0;
    let finalFat = fatsG ? parseFloat(fatsG) : 0;
    let finalNotes = notes;

    // If macros are not manually entered, use Gemini AI to project adult portion macros automatically!
    if (!calories && !proteinG && !carbsG && !fatsG) {
      setIsAnalyzingAi(true);
      try {
        const response = await fetch('/api/ai/estimate-meal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mealDescription: name, category }),
        });
        const data = await response.json();
        if (data.calories) finalCal = Math.round(data.calories);
        if (data.proteinG) finalProt = Math.round(data.proteinG * 10) / 10;
        if (data.carbsG) finalCarb = Math.round(data.carbsG * 10) / 10;
        if (data.fatsG) finalFat = Math.round(data.fatsG * 10) / 10;
        if (data.explanation && !finalNotes) {
          finalNotes = `✨ IA: ${data.explanation}`;
        }
      } catch (err) {
        console.error('Erro ao calcular macros via IA:', err);
      } finally {
        setIsAnalyzingAi(false);
      }
    }

    onAddMeal({
      name: name.trim(),
      time,
      category,
      calories: finalCal,
      proteinG: finalProt,
      carbsG: finalCarb,
      fatsG: finalFat,
      notes: finalNotes,
    });

    setShowMealModal(false);
    setName('');
    setCalories('');
    setProteinG('');
    setCarbsG('');
    setFatsG('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <UtensilsCrossed className="w-6 h-6 text-amber-600" />
            <h2 className="text-xl font-bold text-slate-900">Refeições Diárias & Hidratação</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Garanta a ingestão adequada de proteínas e líquidos para combater o enjoo, constipação e perda de massa muscular.
          </p>
        </div>
        <button
          onClick={() => setShowMealModal(true)}
          className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition flex items-center space-x-2"
          id="btn-add-meal"
        >
          <Plus className="w-4 h-4" />
          <span>Adicionar Refeição</span>
        </button>
      </div>

      {/* Water & Protein Focus Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hydration Widget */}
        <div className="bg-gradient-to-br from-sky-900 to-sky-950 text-white rounded-2xl p-6 shadow-md border border-sky-800 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Droplets className="w-6 h-6 text-sky-400" />
              <h3 className="font-bold text-lg">Controle de Água Diário</h3>
            </div>
            <button
              onClick={onResetWater}
              className="text-[11px] text-sky-300 hover:text-white underline"
            >
              Zerar Água
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-extrabold text-white">
                {(waterAmountMl / 1000).toFixed(2)} <span className="text-base font-normal text-sky-200">L</span>
              </div>
              <span className="text-xs text-sky-300">Meta diária: {(waterGoal / 1000).toFixed(1)} Litros</span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-sky-400">{waterPercent}%</span>
              <span className="text-[11px] block text-sky-300">Concluído</span>
            </div>
          </div>

          {/* Water Progress Bar */}
          <div className="w-full bg-sky-900/60 h-3 rounded-full overflow-hidden border border-sky-800">
            <div 
              className="bg-sky-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${waterPercent}%` }}
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <button
              onClick={() => onAddWater(250)}
              className="flex-1 bg-sky-800 hover:bg-sky-700 text-white font-bold text-xs py-2 rounded-xl border border-sky-700 transition"
              id="water-add-250"
            >
              +250 ml
            </button>
            <button
              onClick={() => onAddWater(500)}
              className="flex-1 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs py-2 rounded-xl transition"
              id="water-add-500"
            >
              +500 ml
            </button>
            <button
              onClick={() => onAddWater(1000)}
              className="flex-1 bg-white hover:bg-sky-50 text-sky-950 font-bold text-xs py-2 rounded-xl transition"
              id="water-add-1000"
            >
              +1.0 Litro
            </button>
          </div>
        </div>

        {/* Protein & Macro Summary Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
                <Flame className="w-5 h-5 text-amber-600" />
                <span>Meta de Proteína (Tirzepatida)</span>
              </h3>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                proteinPercent >= 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
              }`}>
                {totalProtein}g / {proteinGoal}g ({proteinPercent}%)
              </span>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              Devido à redução substancial do apetite com a Tirzepatida, a priorização da proteína evita sarcopenia (perda de músculo).
            </p>

            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-4">
              <div 
                className="bg-amber-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${proteinPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5 text-center text-sm">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
              <span className="text-slate-500 block text-xs uppercase font-bold">Calorias</span>
              <strong className="text-slate-900 text-base sm:text-lg font-bold">{totalCalories}</strong>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80">
              <span className="text-amber-800 block text-xs uppercase font-bold">Proteína</span>
              <strong className="text-amber-900 text-base sm:text-lg font-bold">{totalProtein}g</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
              <span className="text-slate-500 block text-xs uppercase font-bold">Carbos</span>
              <strong className="text-slate-900 text-base sm:text-lg font-bold">{totalCarbs}g</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
              <span className="text-slate-500 block text-xs uppercase font-bold">Gorduras</span>
              <strong className="text-slate-900 text-base sm:text-lg font-bold">{totalFats}g</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Meals Log List Categorized */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
        <h3 className="text-base font-bold text-slate-900">Diário Alimentar do Dia</h3>

        {todayMeals.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">Nenhuma refeição registrada hoje.</p>
        ) : (
          <div className="space-y-4">
            {['breakfast', 'lunch', 'dinner', 'snack'].map((catKey) => {
              const catConfig = mealCategoryLabels[catKey as keyof typeof mealCategoryLabels];
              const mealsInCat = todayMeals.filter(m => m.category === catKey);
              if (mealsInCat.length === 0) return null;
              const Icon = catConfig.icon;

              return (
                <div key={catKey} className="space-y-2">
                  <div className="flex items-center space-x-2 text-slate-800 font-bold text-sm">
                    <div className={`p-1.5 rounded-lg border ${catConfig.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{catConfig.label}</span>
                  </div>

                  <div className="space-y-2">
                    {mealsInCat.map((meal) => (
                      <div 
                        key={meal.id} 
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200/60 gap-3"
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-slate-400 font-medium">{meal.time}</span>
                            <span className="font-bold text-slate-900 text-sm">{meal.name}</span>
                          </div>
                          {meal.notes && <p className="text-xs text-slate-500 italic mt-0.5">"{meal.notes}"</p>}
                        </div>

                        <div className="flex items-center space-x-4 text-xs">
                          <div className="flex space-x-3 text-slate-600">
                            <span><strong className="text-slate-900">{meal.calories}</strong> kcal</span>
                            <span><strong className="text-amber-700">{meal.proteinG}g</strong> prot</span>
                            <span><strong className="text-slate-700">{meal.carbsG}g</strong> carb</span>
                            <span><strong className="text-slate-700">{meal.fatsG}g</strong> gord</span>
                          </div>
                          <button
                            onClick={() => onDeleteMeal(meal.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 transition"
                            title="Remover refeição"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Add Meal */}
      {showMealModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Registrar Refeição</h3>
            
            <form onSubmit={handleMealSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MealItem['category'])}
                    className="w-full border border-slate-300 rounded-lg p-2 text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
                  >
                    <option value="breakfast">Café da Manhã</option>
                    <option value="lunch">Almoço</option>
                    <option value="dinner">Jantar</option>
                    <option value="snack">Lanche / Snack</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Horário</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                    className="w-full border border-slate-300 rounded-lg p-2 text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Descrição do Alimento *</label>
                <input
                  type="text"
                  placeholder="Ex: Peito de frango grelhado + arroz integral + salada"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-4 gap-2 pt-1">
                <div>
                  <label className="block text-slate-700 text-xs font-bold uppercase mb-1">Kcal</label>
                  <input
                    type="number"
                    placeholder="IA"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm sm:text-base text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-amber-800 text-xs font-bold uppercase mb-1">Prot (g)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="IA"
                    value={proteinG}
                    onChange={(e) => setProteinG(e.target.value)}
                    className="w-full border border-amber-300 bg-amber-50/50 rounded-lg p-2.5 text-sm sm:text-base text-slate-900 outline-none font-bold focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 text-xs font-bold uppercase mb-1">Carb (g)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="IA"
                    value={carbsG}
                    onChange={(e) => setCarbsG(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm sm:text-base text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 text-xs font-bold uppercase mb-1">Gord (g)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="IA"
                    value={fatsG}
                    onChange={(e) => setFatsG(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm sm:text-base text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* AI Auto Macro Help Badge */}
              <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 text-xs sm:text-sm text-amber-950 flex items-start space-x-2">
                <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="leading-snug">
                  <strong className="font-bold">Não sabe as gramas?</strong> Deixe os campos acima em branco. Ao salvar, a IA calcula a porção automaticamente!
                </p>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Observações</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Comi bem devagar. Senti saciedade rápida."
                  rows={2}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMealModal(false)}
                  disabled={isAnalyzingAi}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isAnalyzingAi}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition flex items-center space-x-2 disabled:opacity-75 shadow-sm"
                  id="btn-save-meal-submit"
                >
                  {isAnalyzingAi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Analisando com IA...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      <span>Salvar Refeição</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
