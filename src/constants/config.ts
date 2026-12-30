// src/constants/config.ts
// LUMINA — Uygulama Konfigürasyonu
 
// ─── Gemini Pro API ──────────────────────────────────────────
export const GEMINI_CONFIG = {
  API_KEY: process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '',
  MODEL: 'gemini-3.6-flash',
  MAX_TOKENS: 4096,
  TEMPERATURE: 0.2,  // Düşük = daha tutarlı JSON çıktısı
};
 
// ─── Firebase ────────────────────────────────────────────────
export const FIREBASE_CONFIG = {
  apiKey:            process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain:        process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId:         process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket:     process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId:             process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};
 
// ─── Firestore Koleksiyon İsimleri ───────────────────────────
export const COLLECTIONS = {
  USERS:    'users',
  TASKS:    'tasks',
  PROJECTS: 'projects',
};
 
// ─── Aktif Proje ─────────────────────────────────────────────
export const PROJECT_ID = 'lumina-demo-project';
 
// ─── Kanban Kolonları ────────────────────────────────────────
export const KANBAN_COLUMNS = [
  { id: 'todo',        title: 'Yapılacaklar' },
  { id: 'in_progress', title: 'Yapılıyor'    },
  { id: 'done',        title: 'Bitti'        },
] as const;
 
// ─── Verimlilik Skoru Ağırlıkları ────────────────────────────
export const EFFICIENCY_WEIGHTS = {
  COMPLETED_TASK:     40,   // Tamamlanan görev puanı
  ON_TIME_BONUS:      30,   // Zamanında teslim bonusu
  WORKLOAD_BALANCE:   30,   // İş yükü dengesi puanı
};
 
// ─── Uygulama Genel Ayarları ─────────────────────────────────
export const APP_CONFIG = {
  NAME:               'LUMINA',
  VERSION:            '1.0.0',
  DEFAULT_LANGUAGE:   'tr',
  CONFLICT_CHECK:     true,   // Çakışma kontrolü aktif mi?
  AI_AUTO_DELEGATE:   true,   // Otomatik delegasyon aktif mi?
};