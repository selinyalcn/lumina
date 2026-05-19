// src/utils/taskUtils.ts
// LUMINA — Görev Yardımcı Fonksiyonları
 
import { Task, TaskStatus, TaskPriority } from '@/types/Task';
 
// ─── İlerlemeyi Hesapla ───────────────────────────────────────
export const calculateProgress = (task: Task): number => {
  if (task.subtasks.length === 0) return task.status === 'done' ? 100 : 0;
  const completed = task.subtasks.filter((s) => s.isCompleted).length;
  return Math.round((completed / task.subtasks.length) * 100);
};
 
// ─── Durum Türkçe Etiketi ────────────────────────────────────
export const statusLabel = (status: TaskStatus): string => {
  switch (status) {
    case 'todo':        return 'Yapılacak';
    case 'in_progress': return 'Yapılıyor';
    case 'done':        return 'Bitti';
  }
};
 
// ─── Öncelik Türkçe Etiketi ──────────────────────────────────
export const priorityLabel = (priority: TaskPriority): string => {
  switch (priority) {
    case 'low':    return 'Düşük';
    case 'medium': return 'Orta';
    case 'high':   return 'Yüksek';
  }
};
 
// ─── Görevleri Önceliğe Göre Sırala ─────────────────────────
export const sortByPriority = (tasks: Task[]): Task[] => {
  const order = { high: 0, medium: 1, low: 2 };
  return [...tasks].sort((a, b) => order[a.priority] - order[b.priority]);
};
 
// ─── Görevleri Deadline'a Göre Sırala ───────────────────────
export const sortByDeadline = (tasks: Task[]): Task[] => {
  return [...tasks].sort(
    (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
  );
};