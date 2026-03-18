import { GoogleGenAI } from "@google/genai";

// Initialize Gemini API client directly using the process.env.API_KEY environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePostHelp = async (topic: string): Promise<string> => {
  if (!topic) return "";

  try {
    // Using the recommended model for basic text generation tasks.
    const model = 'gemini-3-flash-preview';
    const prompt = `
      Je bent een behulpzame community manager voor "Elenchus", een minimalistisch en intellectueel community platform.
      Schrijf een warm, boeiend en professioneel concept voor een communitybericht op basis van het volgende onderwerp of ruwe idee: "${topic}".
      Schrijf in het Nederlands. Houd de toon rustig, uitnodigend en doordacht. Gebruik alinea's. Houd het onder de 150 woorden.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    // Directly access the text property as defined in the Google GenAI SDK guidelines.
    return response.text || "Sorry, ik kon op dit moment geen concept genereren.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Fout bij verbinden met AI-assistent.";
  }
};