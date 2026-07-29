import { GoogleGenAI, Type } from '@google/genai';
import { UserProfile, MealItem, WeightLog, SymptomLog, AINutritionAnalysis, AIWorkoutPlan } from '../types';

/**
 * Obtém a chave de API do Gemini de forma segura.
 * Prioriza import.meta.env.VITE_GEMINI_API_KEY no ambiente Vite / Vercel.
 */
function getApiKey(): string {
  const metaEnv = (import.meta as any)?.env;
  const viteKey = metaEnv?.VITE_GEMINI_API_KEY;
  const processViteKey = typeof process !== 'undefined' && process.env ? process.env.VITE_GEMINI_API_KEY : '';
  const processKey = typeof process !== 'undefined' && process.env ? process.env.GEMINI_API_KEY : '';

  return viteKey || processViteKey || processKey || '';
}

/**
 * Instancia o cliente oficial do Google Gemini SDK
 */
export function getGeminiClient() {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      'Chave da API do Gemini não configurada. Defina VITE_GEMINI_API_KEY nas variáveis de ambiente da Vercel ou no arquivo .env!'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Utilitário seguro para limpar respostas em Markdown (```json ... ```) e converter para JSON
 */
function cleanAndParseJSON<T>(text: string): T {
  let clean = text.trim();
  if (clean.startsWith('```')) {
    clean = clean.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
  }
  return JSON.parse(clean);
}

/**
 * 1. Estimativa Automática de Macronutrientes por IA para Refeições
 */
export async function estimateMealMacros(mealDescription: string, category: string = 'Geral') {
  const ai = getGeminiClient();

  const prompt = `
Você é um nutricionista especialista em cálculo de macronutrientes para pratos de comida padrão de um adulto no Brasil.
Analise a seguinte descrição de refeição: "${mealDescription}" (Categoria: ${category}).

Estime a quantidade média razoável em gramas e calorias para uma porção individual de adulto:
- Calorias totais (kcal)
- Proteína em gramas (proteinG)
- Carboidratos em gramas (carbsG)
- Gorduras em gramas (fatsG)
- Uma breve explicação em 1 frase (ex: "Estimado para 1 porção de prato feito com 150g de frango, 100g de arroz e feijão").

Retorne estritamente um JSON com a estrutura solicitada.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          calories: { type: Type.NUMBER, description: 'Calorias totais estimadas (kcal)' },
          proteinG: { type: Type.NUMBER, description: 'Proteína em gramas (g)' },
          carbsG: { type: Type.NUMBER, description: 'Carboidratos em gramas (g)' },
          fatsG: { type: Type.NUMBER, description: 'Gorduras em gramas (g)' },
          explanation: { type: Type.STRING, description: 'Resumo da porção estimada de adulto' },
        },
        required: ['calories', 'proteinG', 'carbsG', 'fatsG', 'explanation'],
      },
    },
  });

  return cleanAndParseJSON<{
    calories: number;
    proteinG: number;
    carbsG: number;
    fatsG: number;
    explanation: string;
  }>(response.text || '{}');
}

/**
 * 2. Análise Nutricional Personalizada focada em pacientes usando Tirzepatida
 */
export async function analyzeNutrition(data: {
  meals: MealItem[];
  weightLogs: WeightLog[];
  symptomLogs: SymptomLog[];
  userProfile: UserProfile;
}): Promise<AINutritionAnalysis> {
  const ai = getGeminiClient();

  const { meals, weightLogs, symptomLogs, userProfile } = data;

  const mealsSummary = meals.map(m => `- ${m.name} (${m.category}): ${m.calories}kcal, ${m.proteinG}g proteína, ${m.carbsG}g carbos, ${m.fatsG}g gordura. Obs: ${m.notes || 'Nenhuma'}`).join('\n');
  const latestWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weightKg : userProfile.initialWeightKg;
  const recentSymptoms = symptomLogs.slice(-3).map(s => `Data ${s.date}: Náusea lvl ${s.nausea}, Cansaço lvl ${s.fatigue}, Constipação lvl ${s.constipation}`).join('; ');

  const prompt = `
Você é um Nutricionista clínico especialista em pacientes em tratamento de emagrecimento com Tirzepatida (GLP-1/GIP).
Paciente: ${userProfile.name}, Peso atual: ${latestWeight}kg (meta: ${userProfile.targetWeightKg}kg), Dose atual de Tirzepatida: ${userProfile.currentDoseMg}mg.
Meta diária de proteína: ${userProfile.dailyProteinGoalG}g.

Refeições registradas hoje:
${mealsSummary || 'Nenhuma refeição cadastrada hoje ainda.'}

Sintomas recentes do paciente:
${recentSymptoms || 'Sem registros de sintomas recentes.'}

Analise os dados e gere orientações focadas em:
1. Prevenção de perda de massa muscular (garantir consumo adequado de proteínas).
2. Dicas para evitar enjoo, náuseas ou lentidão gástrica por causa da medicação.
3. Sugestões práticas de refeições de fácil digestão e ricas em proteína.

Retorne estritamente um JSON.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallAssessment: { type: Type.STRING, description: 'Resumo geral em 2-3 frases' },
          positivePoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Lista de acertos do paciente hoje',
          },
          nutritionalAdjustments: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Lista de melhorias e ajustes recomendados',
          },
          suggestedMeals: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                mealName: { type: Type.STRING },
                description: { type: Type.STRING },
                approxProteinG: { type: Type.NUMBER },
                whyGoodForTirzepatide: { type: Type.STRING },
              },
              required: ['mealName', 'description', 'approxProteinG', 'whyGoodForTirzepatide'],
            },
            description: 'Sugestões de refeições fáceis e proteicas',
          },
          symptomPrecautions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Cuidados com náusea ou constipação',
          },
        },
        required: [
          'overallAssessment',
          'positivePoints',
          'nutritionalAdjustments',
          'suggestedMeals',
          'symptomPrecautions',
        ],
      },
    },
  });

  return cleanAndParseJSON<AINutritionAnalysis>(response.text || '{}');
}

/**
 * 3. Sugestão de Exercícios Físicos por Nível de Energia
 */
export async function suggestWorkout(data: {
  energyLevel: number;
  symptoms: SymptomLog | null;
  userProfile: UserProfile;
}): Promise<AIWorkoutPlan> {
  const ai = getGeminiClient();

  const { energyLevel, symptoms, userProfile } = data;

  const prompt = `
Você é um Personal Trainer especialista em condicionamento físico para pacientes em tratamento com medicação GLP-1/GIP (Tirzepatida).
Paciente: ${userProfile.name}, Nível de Energia informado HOJE: ${energyLevel} de 5.
Sintomas de hoje: Náusea lvl ${symptoms?.nausea || 1}, Cansaço lvl ${symptoms?.fatigue || 1}, Dor de cabeça lvl ${symptoms?.headache || 1}.

Recomende um treino personalizado e extremamente seguro para HOJE:
- Se o nível de energia for baixo (1 ou 2), recomende treinos leves (mobilidade, caminhada suave, alongamento).
- Se for moderado/alto (3 a 5), recomende musculação/resistência para preservar massa magra.

Retorne estritamente um JSON.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          energyLevelLabel: { type: Type.STRING },
          intensity: { type: Type.STRING },
          durationMinutes: { type: Type.NUMBER },
          suggestedWorkoutTitle: { type: Type.STRING },
          summary: { type: Type.STRING },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                repsOrDuration: { type: Type.STRING },
                instructions: { type: Type.STRING },
              },
              required: ['name', 'repsOrDuration', 'instructions'],
            },
          },
          hydrationTip: { type: Type.STRING },
          glp1SafetyAdvice: { type: Type.STRING },
        },
        required: [
          'energyLevelLabel',
          'intensity',
          'durationMinutes',
          'suggestedWorkoutTitle',
          'summary',
          'exercises',
          'hydrationTip',
          'glp1SafetyAdvice',
        ],
      },
    },
  });

  return cleanAndParseJSON<AIWorkoutPlan>(response.text || '{}');
}

/**
 * 4. Chat Conversacional com o Assistente de Tirzepatida
 */
export async function generateAiChatResponse(
  userMessage: string,
  history: { role: 'user' | 'assistant'; text: string }[] = []
): Promise<string> {
  const ai = getGeminiClient();

  const systemInstruction = `
Você é o assistente virtual do aplicativo TirzeTrack, especialista em tratamento de perda de peso com Tirzepatida.
Suas respostas devem ser acolhedoras, cientificamente embasadas, objetivas e fáceis de ler.
Lembre-se de reforçar a importância de beber água, consumir proteína e seguir o acompanhamento médico prescrito.
Nunca prescreva dosagens ou medicamentos por conta própria; sempre recomende consultar o médico responsável para ajustes de dose.
  `;

  const contents = [
    ...history.map((h) => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: contents,
    config: {
      systemInstruction,
    },
  });

  return response.text || 'Não foi possível obter a resposta no momento.';
}

/**
 * 5. Gerar Dica Rápida Diária da IA
 */
export async function generateQuickTip(promptText: string): Promise<string> {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: promptText,
    config: {
      systemInstruction: 'Você é um assistente de saúde amigável para pacientes em uso de Tirzepatida. Responda em no máximo 3 frases concisas e motivadoras.',
    },
  });

  return response.text?.trim() || 'Mantenha o foco na hidratação e no consumo adequado de proteínas para proteger sua massa magra!';
}
