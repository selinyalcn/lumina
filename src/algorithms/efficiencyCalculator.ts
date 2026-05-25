// src/algorithms/efficiencyCalculator.ts
// LUMINA — Verimlilik Skoru Hesaplama Algoritması
 
import { Task } from '@/types/Task';
import { EFFICIENCY_WEIGHTS } from '@/constants/config';
 
export interface DailyWorkload {
  day: string;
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
 
export const calculateEfficiency = (tasks: Task[]): EfficiencyResult => {
  const now = new Date();
 
  // Görev yoksa sıfır döndür
  if (tasks.length === 0) {
    return {
      score: 0,
      label: 'Henüz görev yok',
      completed: 0,
      inProgress: 0,
      overdue: 0,
      weeklyData: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((day) => ({
        day, completed: 0, inProgress: 0, overdue: 0,
      })),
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
 
  const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const weeklyData: DailyWorkload[] = days.map((day, index) => {
    const dayTasks = tasks.filter((t) => {
      const taskDay = new Date(t.deadline).getDay();
      const adjustedDay = taskDay === 0 ? 6 : taskDay - 1;
      return adjustedDay === index;
    });
    return {
      day,
      completed: dayTasks.filter((t) => t.status === 'done').length,
      inProgress: dayTasks.filter((t) => t.status === 'in_progress').length,
      overdue: dayTasks.filter(
        (t) => t.status !== 'done' && new Date(t.deadline) < now
      ).length,
    };
  });
 
  return { score, label: getLabel(score), completed, inProgress, overdue, weeklyData };
};
 