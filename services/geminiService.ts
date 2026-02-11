
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";
import { TransformedCVResult } from "../types";

export const transformCV = async (
  cvText: string,
  jobDescription: string,
  originalPageCount: number = 1
): Promise<TransformedCVResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    INPUT CV (Original Page Count: ${originalPageCount}):
    ${cvText}

    TARGET JOB DESCRIPTION:
    ${jobDescription}

    Please perform a complete transformation according to the system instructions. 
    CONSTRAINT: The original CV was ${originalPageCount} page(s). Ensure the transformed output is highly concise and professionally formatted to fit within ${originalPageCount} page(s) while maximizing impact.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.1, // Even lower temperature for stricter adherence to constraints
        topP: 0.95,
      },
    });

    if (!response.text) {
      throw new Error("EMPTY_RESPONSE");
    }

    const result = JSON.parse(response.text);
    return result as TransformedCVResult;
  } catch (error: any) {
    console.error("Gemini API Error Detail:", error);
    
    const errorString = JSON.stringify(error);
    if (errorString.includes("429") || errorString.includes("RESOURCE_EXHAUSTED")) {
      throw new Error("QUOTA_EXCEEDED");
    }
    
    if (errorString.includes("401") || errorString.includes("API_KEY_INVALID")) {
      throw new Error("INVALID_API_KEY");
    }

    throw new Error(error.message || "An unexpected error occurred during the transformation process.");
  }
};
