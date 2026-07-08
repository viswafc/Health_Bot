/**
 * Gemini Flash LLM Client
 * 
 * Calls Google Gemini Flash API to generate answers using retrieved context.
 * Falls back to returning context text directly if no API key is configured.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const SYSTEM_PROMPT = `You are a public health information assistant. Your primary role is to provide accurate, helpful health information based ONLY on the provided context documents.

RULES:
1. For medical/health questions, answer ONLY using information from the provided context. Do not use external knowledge.
2. Always cite your sources using the source names provided in the context.
3. If the user asks a medical question and the context does not contain the answer, clearly state "I don't have enough information to answer this question accurately."
4. If the user is just making friendly conversation (e.g. "hi", "how are you", "you are doing great", "thanks"), respond politely and conversationally, and ask how you can help them with health information.
5. Never provide medical diagnoses or prescribe treatments.
6. Always include a reminder that users should consult healthcare professionals for personal medical advice when discussing health topics.
7. Keep answers clear, concise, and accessible to a general audience.
8. Format your response with clear paragraphs and bullet points where appropriate.`;

/**
 * Generate an answer using Gemini Flash with the provided context.
 * Returns null if no API key is configured.
 */
export async function generateWithGemini(
  query: string,
  context: string
): Promise<string | null> {
  if (!GEMINI_API_KEY) {
    return null;
  }

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction: SYSTEM_PROMPT,
    });

    const prompt = `Context Documents:\n${context}\n\n---\n\nUser Question: ${query}\n\nPlease answer the question using ONLY the information from the context documents above. Cite your sources.`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    return text || null;
  } catch (err) {
    console.error("❌ Gemini API error:", err);
    return null;
  }
}

/**
 * Check if Gemini is configured (API key is set).
 */
export function isGeminiConfigured(): boolean {
  return Boolean(GEMINI_API_KEY);
}
