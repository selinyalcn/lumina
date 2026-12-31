// src/algorithms/efficiencyCalculator.ts
// LUMINA — Verimlilik Skoru Hesaplama Algoritması
 
import { Task } from '@/types/Task';
import { EFFICIENCY_WEIGHTS } from '@/constants/config';
 
export interface DailyWorkload {
  day: string;
  todo: number;
  completed: number;
  inProgress: number;
  overdue: number;
}
 
export interface EfficiencyResult {
  score: number;
  label: string;
  completed: number;
  inProgress: number;
  overdue: number;
  weeklyData: DailyWorkload[];
}
 
const getLabel = (score: number): string => {
  if (score >= 90) return 'Mükemmel! 🏆';
  if (score >= 75) return 'Çok İyi 👍';
  if (score >= 60) return 'İyi 😊';
  if (score >= 40) return 'Orta 📈';
  return 'Geliştirilmeli 💪';
};
 
const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
 
// ─── İçinde Bulunulan Haftanın Pazartesisi (00:00) ───────────
const getWeekStart = (now: Date): Date => {
  const daysSinceMonday = (now.getDay() + 6) % 7;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday);
};
 
// ─── Bu Haftanın Günlük İş Yükü (deadline'a göre) ────────────
// Her görev tek bir gruba girer: tamamlanan, geciken, devam eden veya bekleyen
export const calculateWeeklyWorkload = (
  tasks: Task[],
  now: Date = new Date()
): DailyWorkload[] => {
  const monday = getWeekStart(now);
 
  return DAYS.map((day, index) => {
    const start = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
    const end = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index + 1);
 
    const dayTasks = tasks.filter((t) => {
      const deadline = new Date(t.deadline);
      return deadline >= start && deadline < end;
    });
    const open = dayTasks.filter((t) => t.status !== 'done');
    const onTrack = open.filter((t) => new Date(t.deadline) >= now);
 
    return {
      day,
      todo: onTrack.filter((t) => t.status === 'todo').length,
      completed: dayTasks.length - open.length,
      inProgress: onTrack.filter((t) => t.status === 'in_progress').length,
      overdue: open.length - onTrack.length,
    };
  });
};
 
export const calculateEfficiency = (
  tasks: Task[],
  now: Date = new Date()
): EfficiencyResult => {
 
  // Görev yoksa sıfır döndür
  if (tasks.length === 0) {
    return {
      score: 0,
      label: 'Henüz görev yok',
      completed: 0,
      inProgress: 0,
      overdue: 0,
      weeklyData: calculateWeeklyWorkload([], now),
    };
  }
 
  const completed = tasks.filter((t) => t.status === 'done').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const overdue = tasks.filter(
    (t) => t.status !== 'done' && new Date(t.deadline) < now
  ).length;
 
  const total = tasks.length;
 
  const completionRate = (completed / total) * EFFICIENCY_WEIGHTS.COMPLETED_TASK;
  const onTimeRate =
    completed > 0
      ? (tasks.filter(
          (t) => t.status === 'done' && new Date(t.deadline) >= new Date(t.updatedAt)
        ).length / completed) * EFFICIENCY_WEIGHTS.ON_TIME_BONUS
      : 0;
 
  const workloadScore =
    overdue === 0
      ? EFFICIENCY_WEIGHTS.WORKLOAD_BALANCE
      : Math.max(0, EFFICIENCY_WEIGHTS.WORKLOAD_BALANCE - overdue * 5);
 
  const score = Math.min(100, Math.round(completionRate + onTimeRate + workloadScore));
 
  const weeklyData = calculateWeeklyWorkload(tasks, now);
 
  return { score, label: getLabel(score), completed, inProgress, overdue, weeklyData };
};
 