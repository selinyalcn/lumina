// src/algorithms/efficiencyCalculator.ts
// LUMINA — Verimlilik Skoru Hesaplama Algoritması
 
import { Task } from '@/types/Task';
import { EFFICIENCY_WEIGHTS } from '@/constants/config';
 
// ─── Günlük İş Yoğunluğu ─────────────────────────────────────
export interface DailyWorkload {
  day: string;        // "Pzt", "Sal" vb.
  completed: number;
  inProgress: number;
  overdue: number;
}
 
// ─── Verimlilik Sonucu ────────────────────────────────────────
export interface EfficiencyResult {
  score: number;           // 0-100 arası
  label: string;           // "Mükemmel", "İyi" vb.
  completed: number;
  inProgress: number;
  overdue: number;
  weeklyData: DailyWorkload[];
}
 
// ─── Skora Göre Etiket ────────────────────────────────────────
const getLabel = (score: number): string => {
  if (score >= 90) return 'Mükemmel! 🏆';
  if (score >= 75) return 'Çok İyi 👍';
  if (score >= 60) return 'İyi 😊';
  if (score >= 40) return 'Orta 📈';
  return 'Geliştirilmeli 💪';
};
 
// ─── Ana Hesaplama Fonksiyonu ─────────────────────────────────
export const calculateEfficiency = (tasks: Task[]): EfficiencyResult => {
  const now = new Date();
 
  const completed = tasks.filter((t) => t.status === 'done').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const overdue = tasks.filter(
    (t) => t.status !== 'done' && new Date(t.deadline) < now
  ).length;
 
  const total = tasks.length || 1;
 
  // Tamamlanma oranı
  const completionRate = (completed / total) * EFFICIENCY_WEIGHTS.COMPLETED_TASK;
 
  // Zamanında teslim oranı
  const onTimeRate =
    completed > 0
      ? (tasks.filter(
          (t) =>
            t.status === 'done' && new Date(t.deadline) >= new Date(t.updatedAt)
        ).length /
          completed) *
        EFFICIENCY_WEIGHTS.ON_TIME_BONUS
      : 0;
 
  // İş yükü dengesi (geciken görev yoksa tam puan)
  const workloadScore =
    overdue === 0
      ? EFFICIENCY_WEIGHTS.WORKLOAD_BALANCE
      : Math.max(
          0,
          EFFICIENCY_WEIGHTS.WORKLOAD_BALANCE - overdue * 5
        );
 
  const score = Math.min(100, Math.round(completionRate + onTimeRate + workloadScore));
 
  // ─── Haftalık Veri ──────────────────────────────────────
  const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const weeklyData: DailyWorkload[] = days.map((day, index) => {
    const dayTasks = tasks.filter((t) => {
      const taskDay = new Date(t.deadline).getDay();
      // Pazartesi=1 → index 0, Pazar=0 → index 6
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
 
  return {
    score,
    label: getLabel(score),
    completed,
    inProgress,
    overdue,
    weeklyData,
  };
};
 