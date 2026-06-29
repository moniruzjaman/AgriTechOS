import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || ''; // Ensure this is set in your environment or handled gracefully

let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const generateAgriAdvice = async (prompt: string, context?: string): Promise<string> => {
  if (!ai) {
    return "API Key is missing. Please configure the Google Gemini API Key to use the smart assistant.";
  }

  try {
    const model = "gemini-2.5-flash";
    const fullPrompt = `
      You are an expert agricultural consultant for the "AgriTech Digital Ecosystem".
      
      Context data from the current application view:
      ${context ? context : "No specific data selected."}

      User Question: ${prompt}

      Provide a concise, practical, and helpful response suitable for a farmer or agronomy officer.
      Format with clear headings if necessary.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: fullPrompt,
    });

    return response.text || "I could not generate a response at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error while processing your request. Please try again.";
  }
};