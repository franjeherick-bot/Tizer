import { InjectionLog, WeightLog, SymptomLog, MealItem, UserProfile } from './types';

// Clean initial user profile (Zeroed starting state)
export const initialUserProfile: UserProfile = {
  name: 'Seu Nome',
  initialWeightKg: 80.0,
  targetWeightKg: 65.0,
  heightCm: 165,
  startingDoseMg: 2.5,
  currentDoseMg: 2.5,
  weeklyTargetKg: 0.8,
  injectionDayOfWeek: 5, // Sexta-feira
  waterGoalMl: 2500,
  dailyProteinGoalG: 90,
  startDate: new Date().toISOString().split('T')[0],
};

// Zerado: Empty initial logs so user enters their own data from scratch
export const initialInjectionLogs: InjectionLog[] = [];
export const initialWeightLogs: WeightLog[] = [];
export const initialSymptomLogs: SymptomLog[] = [];
export const initialTodayMeals: MealItem[] = [];

// Demo dataset for testing/preview
export const demoUserProfile: UserProfile = {
  name: 'Ana Silva',
  birthDate: '1992-04-15',
  initialWeightKg: 88.5,
  targetWeightKg: 68.0,
  heightCm: 165,
  startingDoseMg: 2.5,
  currentDoseMg: 2.5,
  weeklyTargetKg: 0.8,
  injectionDayOfWeek: 5,
  waterGoalMl: 2500,
  dailyProteinGoalG: 90,
  startDate: '2026-07-03',
};

export const demoInjectionLogs: InjectionLog[] = [
  {
    id: 'inj-1',
    date: '2026-07-03',
    time: '08:30',
    doseMg: 2.5,
    site: 'abdomen_right',
    notes: 'Primeira dose. Leve náusea após 12h.',
  },
  {
    id: 'inj-2',
    date: '2026-07-10',
    time: '09:00',
    doseMg: 2.5,
    site: 'thigh_right',
    notes: 'Aplicação na coxa. Saciedade sentida rapidamente.',
  },
  {
    id: 'inj-3',
    date: '2026-07-17',
    time: '08:45',
    doseMg: 2.5,
    site: 'abdomen_left',
    notes: 'Tudo tranquilo, boa hidratação no dia.',
  },
  {
    id: 'inj-4',
    date: '2026-07-24',
    time: '08:30',
    doseMg: 2.5,
    site: 'thigh_left',
    notes: 'Quarta dose da fase de adaptação 2.5mg.',
  },
];

export const demoWeightLogs: WeightLog[] = [
  { id: 'w-0', date: '2026-07-03', weightKg: 88.5, waistCm: 96, hipCm: 112, chestCm: 104, notes: 'Início da jornada Tirzepatida' },
  { id: 'w-1', date: '2026-07-10', weightKg: 87.1, waistCm: 95, hipCm: 111, chestCm: 103, notes: 'Primeira semana: -1.4kg' },
  { id: 'w-2', date: '2026-07-17', weightKg: 85.9, waistCm: 94, hipCm: 110, chestCm: 102, notes: 'Segunda semana: -1.2kg' },
  { id: 'w-3', date: '2026-07-24', weightKg: 84.8, waistCm: 92.5, hipCm: 108.5, chestCm: 100.5, notes: 'Terceira semana: -1.1kg' },
  { id: 'w-4', date: '2026-07-29', weightKg: 84.0, waistCm: 91.5, hipCm: 107.5, chestCm: 99.5, notes: 'Pesagem recente: -0.8kg' },
];

export const demoSymptomLogs: SymptomLog[] = [
  { id: 's-1', date: '2026-07-25', nausea: 3, constipation: 2, heartburn: 1, fatigue: 3, headache: 2, appetiteSuppression: 4, mood: 'bom', notes: 'Dia após injeção, leve cansaço e sem fome' },
  { id: 's-2', date: '2026-07-26', nausea: 2, constipation: 3, heartburn: 2, fatigue: 2, headache: 1, appetiteSuppression: 5, mood: 'bom', notes: 'Constipação leve, bebi mais água' },
  { id: 's-3', date: '2026-07-27', nausea: 1, constipation: 2, heartburn: 1, fatigue: 1, headache: 1, appetiteSuppression: 4, mood: 'otimo', notes: 'Energia muito boa hoje' },
  { id: 's-4', date: '2026-07-28', nausea: 1, constipation: 1, heartburn: 1, fatigue: 2, headache: 1, appetiteSuppression: 4, mood: 'otimo', notes: 'Dia muito equilibrado' },
  { id: 's-5', date: '2026-07-29', nausea: 2, constipation: 2, heartburn: 2, fatigue: 2, headache: 1, appetiteSuppression: 4, mood: 'bom', notes: 'Saciedade excelente no almoço' },
];

export const demoTodayMeals: MealItem[] = [
  {
    id: 'm-1',
    time: '08:00',
    name: 'Omelete de 2 ovos com queijo branco e chia',
    calories: 280,
    proteinG: 22,
    carbsG: 3,
    fatsG: 18,
    category: 'breakfast',
    notes: 'Leve e fácil de digerir',
  },
  {
    id: 'm-2',
    time: '12:30',
    name: 'Peito de frango grelhado, brócolis no vapor e batata doce',
    calories: 420,
    proteinG: 40,
    carbsG: 32,
    fatsG: 10,
    category: 'lunch',
    notes: 'Saciedade rápida, comi devagar',
  },
  {
    id: 'm-3',
    time: '16:00',
    name: 'Iogurte grego proteico com morangos',
    calories: 150,
    proteinG: 15,
    carbsG: 12,
    fatsG: 2,
    category: 'snack',
    notes: 'Lanche refrescante',
  },
];
