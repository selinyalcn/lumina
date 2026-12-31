// src/server/auth.ts
// LUMINA — İsteği Yapan Kullanıcıyı Doğrulama (yalnızca sunucuda çalışır)
 
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { ApiError } from './errors';
 
// Google'ın Firebase oturum anahtarlarını imzaladığı açık anahtarlar
const FIREBASE_KEYS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);
 
// ─── Firebase Oturumunu Doğrula → uid ────────────────────────
export const requireUser = async (request: Request): Promise<string> => {
  const token = request.headers.get('Authorization')?.match(/^Bearer (.+)$/)?.[1];
  const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
  if (!token || !projectId) throw new ApiError(401, 'Oturum bulunamadı. Yeniden giriş yap.');
 
  try {
    const { payload } = await jwtVerify(token, FIREBASE_KEYS, {
      algorithms: ['RS256'],
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });
    if (!payload.sub) throw new Error('uid yok');
    return payload.sub;
  } catch (error) {
    console.warn('Oturum doğrulanamadı:', (error as Error).message);
    throw new ApiError(401, 'Oturum doğrulanamadı. Yeniden giriş yap.');
  }
};
