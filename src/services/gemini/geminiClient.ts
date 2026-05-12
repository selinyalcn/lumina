// src/services/gemini/geminiClient.ts
// LUMINA — Gemini Pro API Bağlantısı
 
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_CONFIG } from '../../constants/config';
import { TASK_EXTRACTION_PROMPT } from './prompts';
import { GeminiTaskOutput } from '../../types/Task';
 
// Gemini istemcisini başlat
const genAI = new GoogleGenerativeAI(GEMINI_CONFIG.API_KEY);
 
// ─── Model Al ────────────────────────────────────────────────
const getModel = () => {
  return genAI.getGenerativeModel({
    model: GEMINI_CONFIG.MODEL,
    generationConfig: {
      temperature: GEMINI_CONFIG.TEMPERATURE,
      maxOutputTokens: GEMINI_CONFIG.MAX_TOKENS,
    },
  });
};
 
// ─── Kullanıcı Mesajından Görev Çıkar ────────────────────────
export const extractTaskFromMessage = async (
  userMessage: string
): Promise<GeminiTaskOutput> => {
  try {
    const model = getModel();
 
    // Sistem promptu + kullanıcı mesajını birleştir
    const fullPrompt = `
      ${TASK_EXTRACTION_PROMPT}
      
      KULLANICI MESAJI:
      "${userMessage}"
    `;
 
    const result = await model.generateContent(fullPrompt);
    const responseText = result.response.text();
 
    // Gemini bazen ```json ``` bloğu içinde döndürür, temizle
    const cleanedText = responseText
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();
 
    // JSON'a çevir ve döndür
    const taskOutput: GeminiTaskOutput = JSON.parse(cleanedText);
    return taskOutput;
 
  } catch (error) {
    console.error('Gemini API hatası:', error);
    throw new Error('Mesaj analiz edilemedi. Lütfen tekrar deneyin.');
  }
};