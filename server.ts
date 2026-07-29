import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// Initialize Gemini AI Client lazily or safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY não configurada nos segredos.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API endpoint for Nutrition & Pattern Analysis
app.post("/api/ai/analyze-nutrition", async (req, res) => {
  try {
    const { meals, weightLogs, symptomLogs, userProfile } = req.body;

    const ai = getGeminiClient();

    const prompt = `
Você é um nutricionista especialista em tratamento com agonistas do receptor de GLP-1/GIP (Tirzepatida/Mounjaro/Zepbound).
Analise o perfil e diário recente do paciente abaixo e forneça um relatório estruturado em formato JSON com recomendações personalizadas.

Dados do Paciente:
- Nome: ${userProfile?.name || "Paciente"}
- Peso Atual: ${weightLogs?.[weightLogs.length - 1]?.weightKg || userProfile?.initialWeightKg} kg
- Meta de Peso: ${userProfile?.targetWeightKg} kg
- Meta Diária de Proteína: ${userProfile?.dailyProteinGoalG || 90}g
- Dose Atual de Tirzepatida: ${userProfile?.currentDoseMg || 2.5} mg

Refeições Recentes Cadastradas:
${JSON.stringify(meals, null, 2)}

Sintomas & Efeitos Colaterais Recentes:
${JSON.stringify(symptomLogs, null, 2)}

Histórico de Peso Recente:
${JSON.stringify(weightLogs, null, 2)}

Instruções para Análise:
1. Avalie o consumo diário de proteína (essencial para conter a perda de massa magra no tratamento com Tirzepatida).
2. Verifique se o volume das refeições e gorduras podem estar agravando sintomas como náusea, azia ou digestão lenta.
3. Se houver sinal de constipação, recomende fibras solúveis, hidratação adequada e horários fracionados.
4. Elogie pontos positivos e traga 3 sugestões práticas de refeições hiperproteicas e de fácil digestão.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallAssessment: {
              type: Type.STRING,
              description: "Resumo geral amigável e encorajador da alimentação recente.",
            },
            positivePoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de 2 a 3 hábitos positivos identificados nas refeições.",
            },
            nutritionalAdjustments: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Ajustes nutricionais específicos e práticos focados no uso de Tirzepatida.",
            },
            suggestedMeals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  mealName: { type: Type.STRING },
                  description: { type: Type.STRING },
                  approxProteinG: { type: Type.NUMBER },
                  approxCalories: { type: Type.NUMBER },
                  whyGoodForTirzepatide: { type: Type.STRING },
                },
                required: ["mealName", "description", "approxProteinG", "approxCalories", "whyGoodForTirzepatide"],
              },
            },
            symptomPrecautions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Dicas específicas para evitar ou aliviar efeitos colaterais relatados (ex: náusea, azia, constipação).",
            },
          },
          required: ["overallAssessment", "positivePoints", "nutritionalAdjustments", "suggestedMeals", "symptomPrecautions"],
        },
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Erro na análise nutricional IA:", error);
    res.status(500).json({
      error: error?.message || "Erro ao gerar análise nutricional com IA.",
    });
  }
});

// API endpoint for Workout Suggestions based on Energy Level
app.post("/api/ai/suggest-workout", async (req, res) => {
  try {
    const { energyLevel, symptoms, userProfile } = req.body;

    const ai = getGeminiClient();

    const energyDescriptions: Record<number, string> = {
      1: "Muito Baixa / Exausto(a)",
      2: "Baixa / Cansaço Leve",
      3: "Moderada / Energia Normal",
      4: "Boa / Disposto(a)",
      5: "Excelente / Muita Energia",
    };

    const energyLabel = energyDescriptions[energyLevel] || "Moderada";

    const prompt = `
Você é um treinador físico e fisioterapeuta especializado em pacientes em uso de Tirzepatida (GLP-1/GIP).
Crie um plano de exercícios físicos sob medida adaptado estritamente ao nível de energia atual e sintomas do paciente.

Dados Atuais:
- Nível de Energia Informado (1 a 5): ${energyLevel}/5 (${energyLabel})
- Sintomas Atuais Relatados: ${JSON.stringify(symptoms || [])}
- Peso Atual: ${userProfile?.initialWeightKg || 80} kg
- Dose de Tirzepatida: ${userProfile?.currentDoseMg || 2.5} mg

Regras de Segurança para GLP-1:
- Se a energia for 1 ou 2, sugira mobilidade suave, caminhada leve ou alongamentos para manter o corpo ativo sem estressar o organismo.
- Se a energia for 3+, incorpore exercícios de força (musculação, peso corporal, elásticos) para PRESERVAR MASSA MAGRA durante o déficit calórico.
- Avise sobre hidratação constante e parar se sentir tontura ou hipotensão postural.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            energyLevelLabel: { type: Type.STRING },
            summary: { type: Type.STRING },
            suggestedWorkoutTitle: { type: Type.STRING },
            durationMinutes: { type: Type.NUMBER },
            intensity: { type: Type.STRING },
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  repsOrDuration: { type: Type.STRING },
                  instructions: { type: Type.STRING },
                },
                required: ["name", "repsOrDuration", "instructions"],
              },
            },
            glp1SafetyAdvice: { type: Type.STRING },
            hydrationTip: { type: Type.STRING },
          },
          required: [
            "energyLevelLabel",
            "summary",
            "suggestedWorkoutTitle",
            "durationMinutes",
            "intensity",
            "exercises",
            "glp1SafetyAdvice",
            "hydrationTip",
          ],
        },
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Erro na sugestão de exercícios IA:", error);
    res.status(500).json({
      error: error?.message || "Erro ao sugerir exercícios com IA.",
    });
  }
});

// API endpoint for automatic Meal Macro Estimation with Gemini AI
app.post("/api/ai/estimate-meal", async (req, res) => {
  try {
    const { mealDescription, category } = req.body;

    const ai = getGeminiClient();

    const prompt = `
Você é um nutricionista especialista em cálculo de macronutrientes para pratos de comida padrão de um adulto no Brasil.
Analise a seguinte descrição de refeição ou prato de comida: "${mealDescription}" (Categoria: ${category || 'Geral'}).

Estime a quantidade média razoável em gramas e calorias para uma porção individual de adulto:
- Calorias totais (kcal)
- Proteína em gramas (proteinG)
- Carboidratos em gramas (carbsG)
- Gorduras em gramas (fatsG)
- Uma breve explicação em 1 frase (ex: "Estimado para 1 porção de prato feito com 150g de frango, 100g de arroz e feijão").

Retorne estritamente um JSON com a estrutura solicitada.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            calories: { type: Type.NUMBER, description: "Calorias totais estimadas (kcal)" },
            proteinG: { type: Type.NUMBER, description: "Proteína em gramas (g)" },
            carbsG: { type: Type.NUMBER, description: "Carboidratos em gramas (g)" },
            fatsG: { type: Type.NUMBER, description: "Gorduras em gramas (g)" },
            explanation: { type: Type.STRING, description: "Resumo da porção estimada de adulto" },
          },
          required: ["calories", "proteinG", "carbsG", "fatsG", "explanation"],
        },
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Erro no cálculo de macros da refeição IA:", error);
    res.status(500).json({
      error: error?.message || "Erro ao estimar nutrientes da refeição.",
    });
  }
});

// API endpoint for AI Assistant Chat
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;

    const ai = getGeminiClient();

    const systemInstruction = `
Você é o assistente virtual TirzeTrack IA, especialista empático e baseado em evidências no acompanhamento de pacientes em tratamento com Tirzepatida (Mounjaro / Zepbound).
Responda sempre em Português do Brasil com linguagem clara, encorajadora, profissional e prática.
Sempre lembre o usuário de que suas respostas são orientações gerais e nutricionais para otimizar o tratamento, mas não substituem a consulta com o médico endocrinologista ou nutricionista responsável.
Foque em:
- Estratégias para bater a meta de proteínas (essencial para massa magra).
- Dicas para aliviar náuseas, azia e constipação (hidratação, fibras, chás, fracionamento).
- Cuidados no dia da aplicação da dose.
- Manutenção da hidratação diária (2.5L+).
    `;

    const contents = [
      ...(conversationHistory || []).map((msg: { role: string; text: string }) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      })),
      { role: "user", parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents,
      config: {
        systemInstruction,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Erro no chat IA:", error);
    res.status(500).json({
      error: error?.message || "Erro ao comunicar com o assistente IA.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor TirzeTrack rodando em http://localhost:${PORT}`);
  });
}

startServer();
