// src/server/gemini.ts
// LUMINA — Gemini API Bağlantısı (yalnızca sunucuda çalışır)
 
import { GoogleGenerativeAI } from '@google/generative-ai';
import { SUBTASK_EXTRACTION_PROMPT, TASK_EXTRACTION_PROMPT } from './prompts';
import { GeminiTaskOutput } from '@/types/Task';
import { ApiError } from './errors';
 
const MODEL = 'gemini-3.6-flash';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite'; // Ana model yoğunsa kullanılır
 
// ─── Model Al ────────────────────────────────────────────────
const getModel = (model: string) => {
  // EXPO_PUBLIC_ öneki olmadığı için bu değer uygulama paketine girmez
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new ApiError(500, 'Sunucuda GEMINI_API_KEY tanımlı değil.');
 
  return new GoogleGenerativeAI(apiKey).getGenerativeModel({
    model,
    generationConfig: {
      temperature: 0.2, // Düşük = daha tutarlı JSON çıktısı
      maxOutputTokens: 8192,
    },
  });
};
 
// ─── Geçici Hata mı? ─────────────────────────────────────────
// Durum kodu yoksa bağlantı kopmuştur. 429: kota/hız sınırı, 5xx: sunucu yoğun.
// 403 gibi kalıcı hatalarda tekrar denemek işe yaramaz.
const isTemporary = (error: unknown): boolean => {
  if (error instanceof ApiError) return false;
  const status = (error as { status?: number }).status;
  return !status || status === 429 || status >= 500;
};
 
const RETRY_DELAY_MS = 2000;
 
// ─── İsteği Gönder, Geçici Hatada Yeniden Dene ───────────────
// Sıra: ana model → bekle, ana model → yedek model
const generateText = async (prompt: string): Promise<string> => {
  const send = async (model: string) =>
    (await getModel(model).generateContent(prompt)).response.text();
 
  try {
    return await send(MODEL);
  } catch (error) {
    if (!isTemporary(error)) throw error;
  }
 
  await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
  try {
    return await send(MODEL);
  } catch (error) {
    if (!isTemporary(error)) throw error;
  }
 
  return send(FALLBACK_MODEL);
};
 
// ─── JSON Yanıtı Oku ─────────────────────────────────────────
// Yanıttan istenen listeyi döndürür, ayrıntılı hatayı yalnızca sunucu günlüğüne yazar
const generateList = async <T>(prompt: string, field: string): Promise<T[]> => {
  try {
    const responseText = await generateText(prompt);
    // Gemini bazen ```json ``` bloğu içinde döndürür, temizle
    const json = JSON.parse(responseText.replace(/```json/g, '').replace(/```/g, '').trim());
    const list = json[field];
    if (!Array.isArray(list) || list.length === 0) throw new Error(`Yanıtta "${field}" yok.`);
    return list;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.warn('Gemini API hatası:', error);
 
    const status = (error as { status?: number }).status;
    throw status === 429 || (status && status >= 500)
      ? new ApiError(503, 'Yapay zekâ şu an yoğun. Birazdan tekrar dene.')
      : new ApiError(502, 'Mesaj analiz edilemedi. Lütfen tekrar deneyin.');
  }
};
 
// ─── Kullanıcı Mesajından Görevleri Çıkar (kişi başına bir görev) ─
export const extractTasksFromMessage = (
  userMessage: string,
  team: string[],
  now: string
): Promise<GeminiTaskOutput[]> =>
  generateList<GeminiTaskOutput>(`
      ${TASK_EXTRACTION_PROMPT}
      
      ŞU ANKİ TARİH VE SAAT: ${now}
      EKİP: ${JSON.stringify(team)}
      
      KULLANICI MESAJI:
      "${userMessage}"
    `, 'tasks');
 
// ─── Var Olan Göreve Eklenecek Alt Görevleri Çıkar ───────────
export const extractSubtasksFromMessage = (
  userMessage: string,
  taskTitle: string,
  existing: string[]
): Promise<string[]> =>
  generateList<string>(`
      ${SUBTASK_EXTRACTION_PROMPT}
      
      GÖREV: "${taskTitle}"
      MEVCUT ALT GÖREVLER: ${JSON.stringify(existing)}
      
      KULLANICI MESAJI:
      "${userMessage}"
    `, 'subtasks');
