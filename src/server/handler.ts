// src/server/handler.ts
// LUMINA — API Uçlarının Ortak Adımları: oturum, hız sınırı, hata yanıtı
 
import { requireUser } from './auth';
import { ApiError } from './errors';
 
const LIMIT_PER_MINUTE = 20;
const recentRequests = new Map<string, number[]>();
 
// ─── Kullanıcı Başına Hız Sınırı ─────────────────────────────
// Bellekte tutulur, birden fazla sunucuda ortak bir depo gerekir
const checkRateLimit = (uid: string) => {
  const now = Date.now();
  const recent = (recentRequests.get(uid) ?? []).filter((time) => now - time < 60_000);
  if (recent.length >= LIMIT_PER_MINUTE) {
    throw new ApiError(429, 'Çok fazla istek gönderdin. Bir dakika sonra tekrar dene.');
  }
  recentRequests.set(uid, [...recent, now]);
};
 
export const handlePost = async (
  request: Request,
  action: (body: Record<string, unknown>) => Promise<object>
): Promise<Response> => {
  try {
    checkRateLimit(await requireUser(request));
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') throw new ApiError(400, 'Geçersiz istek.');
    return Response.json(await action(body));
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error('API hatası:', error);
    return Response.json({ error: 'Beklenmeyen bir hata oluştu.' }, { status: 500 });
  }
};
 
// ─── Girdi Kontrolleri ───────────────────────────────────────
export const readText = (value: unknown, maxLength: number): string => {
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength) {
    throw new ApiError(400, 'Geçersiz istek.');
  }
  return value;
};
 
export const readTextList = (value: unknown, maxItems: number): string[] => {
  if (!Array.isArray(value) || value.length > maxItems) throw new ApiError(400, 'Geçersiz istek.');
  return value.map((item) => readText(item, 300));
};
