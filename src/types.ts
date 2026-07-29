export type InjectionSite = 'abdomen_left' | 'abdomen_right' | 'thigh_left' | 'thigh_right' | 'arm_left' | 'arm_right';

export interface InjectionLog {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  doseMg: number; // e.g. 2.5, 5.0, 7.5, 10.0, 12.5, 15.0
  site: InjectionSite;
  notes?: string;
}

export interface WeightLog {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  waistCm?: number;
  hipCm?: number;
  chestCm?: number;
  notes?: string;
}

export interface SymptomLog {
  id: string;
  date: string; // YYYY-MM-DD
  nausea: number; // 1 to 5
  constipation: number; // 1 to 5
  heartburn: number; // 1 to 5
  fatigue: number; // 1 to 5
  headache: number; // 1 to 5
  appetiteSuppression: number; // 1 to 5 (1 = muuuita fome, 5 = zero fome)
  mood: 'otimo' | 'bom' | 'neutro' | 'baixo' | 'ruim';
  notes?: string;
}

export interface MealItem {
  id: string;
  time: string;
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  notes?: string;
}

export interface WaterLog {
  date: string; // YYYY-MM-DD
  amountMl: number;
  goalMl: number;
}

export interface UserProfile {
  name: string;
  birthDate?: string; // YYYY-MM-DD
  initialWeightKg: number;
  targetWeightKg: number;
  heightCm: number;
  startingDoseMg: number;
  currentDoseMg: number;
  weeklyTargetKg: number;
  injectionDayOfWeek: number; // 0 = Domingo, 1 = Segunda... 6 = Sábado
  waterGoalMl: number;
  dailyProteinGoalG: number;
  startDate: string; // YYYY-MM-DD
}

export interface AINutritionAnalysis {
  overallAssessment: string;
  positivePoints: string[];
  nutritionalAdjustments: string[];
  suggestedMeals: {
    mealName: string;
    description: string;
    approxProteinG: number;
    approxCalories: number;
    whyGoodForTirzepatide: string;
  }[];
  symptomPrecautions: string[];
}

export interface AIWorkoutPlan {
  energyLevelLabel: string;
  summary: string;
  suggestedWorkoutTitle: string;
  durationMinutes: number;
  intensity: 'Leve' | 'Moderada' | 'Intensa';
  exercises: {
    name: string;
    repsOrDuration: string;
    instructions: string;
  }[];
  glp1SafetyAdvice: string;
  hydrationTip: string;
}
