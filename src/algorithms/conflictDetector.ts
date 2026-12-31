// src/algorithms/conflictDetector.ts
// LUMINA — Deadline Çakışma Tespit Algoritması
 
import { Task, ConflictWarning } from '../types/Task';
 
// ─── İki Tarih Aynı Gün mü? ──────────────────────────────────
const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};
 
// ─── Tarihler 2 Saat İçinde mi? ──────────────────────────────
const isWithinTwoHours = (date1: Date, date2: Date): boolean => {
  const diff = Math.abs(date1.getTime() - date2.getTime());
  const twoHoursInMs = 2 * 60 * 60 * 1000;
  return diff <= twoHoursInMs;
};
 
// ─── Ana Çakışma Kontrol Fonksiyonu ─────────────────────────
export const detectConflict = (
  newDeadline: Date,
  newAssigneeId: string,
  existingTasks: Task[]
): ConflictWarning => {
 
  // Sadece aynı kişinin tamamlanmamış görevlerine bak
  const assigneeTasks = existingTasks.filter(
    (task) =>
      task.assigneeId === newAssigneeId &&
      task.acceptance !== 'rejected' &&
      task.status !== 'done'
  );
 
  for (const task of assigneeTasks) {
    const existingDeadline = new Date(task.deadline);
 
    // 2 saat içinde deadline varsa çakışma var (gece yarısını aşsa bile)
    if (isWithinTwoHours(newDeadline, existingDeadline)) {
      return {
        hasConflict: true,
        conflictingTaskId: task.id,
        conflictingTaskTitle: task.title,
        message: `⚠️ Dikkat: "${task.title}" görevi ile deadline çakışıyor!`,
      };
    }
  }
 
  // Çakışma yok
  return { hasConflict: false };
};
 
// ─── İş Yükü Kontrolü (Günde max 3 görev) ───────────────────
export const checkWorkloadLimit = (
  newDeadline: Date,
  newAssigneeId: string,
  existingTasks: Task[]
): boolean => {
  const sameDay = existingTasks.filter(
    (task) =>
      task.assigneeId === newAssigneeId &&
      task.acceptance !== 'rejected' &&
      task.status !== 'done' &&
      isSameDay(new Date(task.deadline), newDeadline)
  );
 
  // O gün zaten 3 görev varsa yeni görev limiti aşar
  return sameDay.length >= 3;
};
 
// ─── Göreve Ait Uyarı (çakışma, yoksa günlük limit) ──────────
export const getTaskWarning = (
  task: { deadline: Date; assigneeId: string },
  existingTasks: Task[]
): ConflictWarning | null => {
  if (!task.assigneeId) return null; // Kimseye atanmamış
 
  const conflict = detectConflict(task.deadline, task.assigneeId, existingTasks);
  if (conflict.hasConflict) return conflict;
 
  return checkWorkloadLimit(task.deadline, task.assigneeId, existingTasks)
    ? { hasConflict: true, message: '⚠️ Bu kişinin o gün zaten 3 görevi var!' }
    : null;
};
