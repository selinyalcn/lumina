// src/algorithms/workloadBalancer.ts
// LUMINA — İş Yükü Dengeleme Algoritması
 
import { Task } from '@/types/Task';
 
export interface WorkloadSummary {
  userId: string;
  displayName: string;
  activeTaskCount: number;
  overdueCount: number;
  isOverloaded: boolean;
}
 
const MAX_DAILY_TASKS = 3;
 
// ─── Kullanıcı İş Yükü Özeti ─────────────────────────────────
export const getWorkloadSummary = (
  tasks: Task[],
  users: { uid: string; displayName: string }[]
): WorkloadSummary[] => {
  return users.map((user) => {
    const userTasks = tasks.filter(
      (t) => t.assigneeId === user.uid && t.acceptance !== 'rejected' && t.status !== 'done'
    );
    const overdueCount = userTasks.filter(
      (t) => new Date(t.deadline) < new Date()
    ).length;
 
    return {
      userId: user.uid,
      displayName: user.displayName,
      activeTaskCount: userTasks.length,
      overdueCount,
      isOverloaded: userTasks.length >= MAX_DAILY_TASKS,
    };
  });
};
 
// ─── En Az Yüklü Kullanıcıyı Bul ────────────────────────────
export const getLeastLoadedUser = (
  tasks: Task[],
  users: { uid: string; displayName: string }[]
): string | null => {
  if (users.length === 0) return null;
 
  const summaries = getWorkloadSummary(tasks, users);
  summaries.sort((a, b) => a.activeTaskCount - b.activeTaskCount);
  return summaries[0].userId;
};
 