// src/algorithms/autoDelegation.ts
// LUMINA — Otomatik Görev Atama Algoritması
 
import { Task, TeamRole } from '@/types/Task';
 
// ─── Mesajdan @ Kullanıcısını Çıkar ──────────────────────────
export const extractAssignee = (message: string): string | null => {
  const match = message.match(/@(\w+)/);
  return match ? `@${match[1]}` : null;
};
 
// ─── İsmi Karşılaştırma İçin Sadeleştir ─────────────────────
// "@Ayşe Yılmaz" ve "ayşeyılmaz" aynı kişi sayılır
const normalizeName = (name: string): string =>
  name.replace(/[@\s]/g, '').toLocaleLowerCase('tr-TR');
 
// ─── Atanan İsimden Kullanıcı ID'si Bul ──────────────────────
export const resolveAssigneeId = (
  assignee: string,
  users: { uid: string; displayName: string }[]
): string => {
  const name = normalizeName(assignee ?? '');
  if (!name || name === normalizeName('Atanmadı')) return '';
 
  const match = users.find((u) => normalizeName(u.displayName ?? '') === name);
  // Kayıtlı değilse isimden sabit bir anahtar üret (çakışma kontrolü yine çalışsın)
  return match ? match.uid : `name:${name}`;
};
 
// ─── Role Göre Görev Kategorisi ──────────────────────────────
export const getTaskCategoryByRole = (role: TeamRole): string[] => {
  switch (role) {
    case 'design':
      return ['tasarım', 'ui', 'ux', 'renk', 'logo', 'figma', 'görsel'];
    case 'dev':
      return ['kod', 'api', 'backend', 'frontend', 'bug', 'fix', 'test', 'deploy'];
    case 'qa':
      return ['test', 'hata', 'bug', 'kontrol', 'doğrula', 'review'];
    case 'manager':
      return ['plan', 'toplantı', 'rapor', 'sunum', 'analiz', 'yönet'];
    default:
      return [];
  }
};
 
// ─── En Uygun Kişiyi Bul ─────────────────────────────────────
export const findBestAssignee = (
  taskTitle: string,
  availableUsers: { uid: string; displayName: string; role: TeamRole }[],
  existingTasks: Task[]
): string | null => {
  const titleLower = taskTitle.toLowerCase();
 
  // Göreve uygun role sahip kullanıcıları bul
  const suitable = availableUsers.filter((user) => {
    const keywords = getTaskCategoryByRole(user.role);
    return keywords.some((kw) => titleLower.includes(kw));
  });
 
  if (suitable.length === 0) return null;
 
  // En az görevi olan kişiyi seç
  const withTaskCount = suitable.map((user) => ({
    ...user,
    taskCount: existingTasks.filter(
      (t) => t.assigneeId === user.uid && t.status !== 'done'
    ).length,
  }));
 
  withTaskCount.sort((a, b) => a.taskCount - b.taskCount);
  return withTaskCount[0].uid;
};