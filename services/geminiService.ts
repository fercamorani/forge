
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function parseWorkoutCommand(text: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extraia os dados deste exercício: "${text}".
                 Retorne em JSON: { "name": "nome do exercicio", "sets": número, "reps": "ex: 12 ou 10-12", "weight": número }.
                 Se não for exercício físico, responda: {"error": true}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            sets: { type: Type.NUMBER },
            reps: { type: Type.STRING },
            weight: { type: Type.NUMBER },
            error: { type: Type.BOOLEAN }
          }
        }
      },
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}
