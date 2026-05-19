// src/utils/formatters.ts
// LUMINA — Formatlama Yardımcı Fonksiyonları
 
// ─── Sayıyı Yüzdeye Formatla ──────────────────────────────────
export const formatPercent = (value: number): string => {
  return `${Math.min(100, Math.max(0, Math.round(value)))}%`;
};
 
// ─── İsmin İlk Harfini Al (Avatar için) ──────────────────────
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};
 
// ─── Uzun Metni Kısalt ────────────────────────────────────────
export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};
 
// ─── Sayıyı Formatla (1000 → 1K) ─────────────────────────────
export const formatNumber = (num: number): string => {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
};