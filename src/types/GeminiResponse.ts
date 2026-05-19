// src/types/GeminiResponse.ts
// LUMINA — Gemini API Yanıt Tip Tanımları
 
export interface GeminiCandidate {
  content: {
    parts: { text: string }[];
    role: string;
  };
  finishReason: string;
}
 
export interface GeminiAPIResponse {
  candidates: GeminiCandidate[];
  usageMetadata: {
    promptTokenCount: number;
    candidatesTokenCount: number;
    totalTokenCount: number;
  };
}
 
// ─── İşlenmiş Gemini Yanıtı ──────────────────────────────────
export interface ParsedGeminiResponse {
  success: boolean;
  text: string;
  error?: string;
}