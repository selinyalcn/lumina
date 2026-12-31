// src/algorithms/autoDelegation.ts
// LUMINA — Otomatik Görev Atama Algoritması
 
import { Task, TeamRole } from '@/types/Task';
import { normalizeName } from '@/utils/nameUtils';
import { getLeastLoadedUser } from './workloadBalancer';
 
// ─── Mesajdan @ Kullanıcısını Çıkar ──────────────────────────
export const extractAssignee = (message: string): string | null => {
  const match = message.match(/@(\w+)/);
  return match ? `@${match[1]}` : null;
};
 
// ─── Atanan İsmi Kayıtlı Kullanıcıyla Eşleştir ───────────────
export const findUserByName = <T extends { displayName: string }>(
  assignee: string,
  users: T[]
): T | undefined => {
  const name = normalizeName(assignee);
  const exact = users.find((u) => normalizeName(u.displayName ?? '') === name);
  if (exact) return exact;
 
  // "@Ali" yazılmışsa ve ekipte adı Ali olan tek kişi varsa odur
  const byFirstName = users.filter(
    (u) => normalizeName((u.displayName ?? '').trim().split(/\s+/)[0]) === name
  );
  return byFirstName.length === 1 ? byFirstName[0] : undefined;
};
 
export const resolveAssigneeId = (
  assignee: string,
  users: { uid: string; displayName: string }[]
): string => {
  const name = normalizeName(assignee ?? '');
  if (!name || name === normalizeName('Atanmadı')) return '';
 
  // Kayıtlı değilse isimden sabit bir anahtar üret (çakışma kontrolü yine çalışsın)
  return findUserByName(assignee, users)?.uid ?? `name:${name}`;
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
 
// ─── Metni Küçük Harfli Kelimelere Ayır ─────────────────────
// Türkçe ve İngilizce kurallar birlikte: "İnceleme" → "inceleme", "API" → "api"
const toWords = (text: string): string[] =>
  [text.toLocaleLowerCase('tr-TR'), text.toLowerCase()].flatMap((t) =>
    t.split(/[^a-zçğıöşü0-9]+/)
  );
 
// ─── En Uygun Kişiyi Bul ─────────────────────────────────────
// Görev metnine uyan roldeki kişiler arasından en az aktif görevi olanı seçer
export const findBestAssignee = (
  taskText: string,
  availableUsers: { uid: string; displayName: string; role: TeamRole }[],
  existingTasks: Task[]
): string | null => {
  const words = toWords(taskText);
 
  // Göreve uygun role sahip kullanıcıları bul
  const suitable = availableUsers.filter((user) =>
    getTaskCategoryByRole(user.role).some((kw) =>
      words.some((word) => word.startsWith(kw))
    )
  );
 
  // En az yüklü olanı seç
  return getLeastLoadedUser(existingTasks, suitable);
};
