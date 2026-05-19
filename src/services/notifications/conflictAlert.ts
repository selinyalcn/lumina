// src/services/notifications/conflictAlert.ts
// LUMINA — Çakışma Uyarı Servisi
 
import { ConflictWarning } from '@/types/Task';
 
// ─── Çakışma Mesajı Oluştur ───────────────────────────────────
export const buildConflictMessage = (warning: ConflictWarning): string => {
  if (!warning.hasConflict) return '';
 
  if (warning.conflictingTaskTitle) {
    return `⚠️ "${warning.conflictingTaskTitle}" görevi ile deadline çakışıyor! Yine de devam etmek istiyor musun?`;
  }
 
  return warning.message ?? '⚠️ Deadline çakışması tespit edildi!';
};
 
// ─── İş Yükü Aşımı Mesajı ───────────────────────────────────
export const buildWorkloadMessage = (assigneeName: string): string => {
  return `⚠️ ${assigneeName} bu gün için zaten 3 göreve sahip. Yine de atamak istiyor musun?`;
};
 