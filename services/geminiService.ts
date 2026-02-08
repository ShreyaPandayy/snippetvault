import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateCodeSnippet = async (prompt: string): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an expert coding assistant. The user wants a code snippet or explanation. 
      
      User Prompt: "${prompt}"
      
      Requirements:
      1. Provide a clear, concise explanation if needed, but prioritize the code.
      2. Wrap all code in standard Markdown code blocks (e.g., \`\`\`language ... \`\`\`).
      3. Do not include conversational filler like "Here is your code". Just the content formatted in Markdown.
      `,
    });
    
    return response.text || '';
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate code snippet.");
  }
};
