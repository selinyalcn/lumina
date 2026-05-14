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
      task.status !== 'done'
  );
 
  for (const task of assigneeTasks) {
    const existingDeadline = new Date(task.deadline);
 
    // Aynı gün ve 2 saat içinde deadline varsa çakışma var
    if (
      isSameDay(newDeadline, existingDeadline) &&
      isWithinTwoHours(newDeadline, existingDeadline)
    ) {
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
      task.status !== 'done' &&
      isSameDay(new Date(task.deadline), newDeadline)
  );
 
  // Aynı günde 3'ten fazla görev varsa aşım var
  return sameDay.length >= 3;
};
 