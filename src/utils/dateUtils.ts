// src/utils/dateUtils.ts
// LUMINA — Tarih Yardımcı Fonksiyonları
 
// ─── Tarihi Türkçe Formatla ───────────────────────────────────
export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};
 
// ─── Kısa Tarih (24 Nis) ─────────────────────────────────────
export const formatShortDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
  });
};
 
// ─── Deadline Geçmiş mi? ─────────────────────────────────────
export const isOverdue = (date: Date | string): boolean => {
  return new Date(date) < new Date();
};
 
// ─── Kaç Gün Kaldı? ──────────────────────────────────────────
export const daysRemaining = (date: Date | string): number => {
  const diff = new Date(date).getTime() - new Date().getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};
 
// ─── Deadline Etiketi ────────────────────────────────────────
export const deadlineLabel = (date: Date | string): string => {
  const days = daysRemaining(date);
  if (days < 0) return `${Math.abs(days)} gün gecikti!`;
  if (days === 0) return 'Bugün!';
  if (days === 1) return 'Yarın';
  return `${days} gün kaldı`;
};