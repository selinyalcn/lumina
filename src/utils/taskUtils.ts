// src/utils/taskUtils.ts
// LUMINA — Görev Yardımcı Fonksiyonları
 
import { SubTask, Task, TaskStatus, TaskPriority } from '@/types/Task';
 
// ─── İlerlemeyi Hesapla ───────────────────────────────────────
export const calculateProgress = (task: Task): number => {
  if (task.subtasks.length === 0) return task.status === 'done' ? 100 : 0;
  const completed = task.subtasks.filter((s) => s.isCompleted).length;
  return Math.round((completed / task.subtasks.length) * 100);
};
 
// ─── Alt Görev Değişince İlerleme ve Kolon ───────────────────
// Görev ancak bütün alt görevler bitince "Bitti" olur, biri bitince "Yapılıyor"a geçer
export const applySubtasks = (
  task: Pick<Task, 'status'>,
  subtasks: SubTask[]
): Pick<Task, 'subtasks' | 'progress' | 'status'> => {
  const completed = subtasks.filter((s) => s.isCompleted).length;
  const progress = subtasks.length > 0 ? Math.round((completed / subtasks.length) * 100) : 0;
 
  let status: TaskStatus = task.status;
  if (subtasks.length > 0 && completed === subtasks.length) status = 'done';
  else if (completed > 0 || task.status === 'done') status = 'in_progress';
 
  return { subtasks, progress, status };
};
 
// Açık alt görevi olan görev "Bitti"ye taşınamaz
export const hasOpenSubtasks = (task: Task): boolean =>
  task.subtasks.some((s) => !s.isCompleted);
 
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