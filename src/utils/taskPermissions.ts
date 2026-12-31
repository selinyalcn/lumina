// src/utils/taskPermissions.ts
// LUMINA — Görevde Kim Ne Yapabilir?
 
import { Task, TaskAcceptance } from '@/types/Task';
 
// Kayıtlı bir üyeye mi atanmış? ("name:" ile başlayanlar kayıtlı değil)
const hasRegisteredAssignee = (assigneeId?: string): boolean =>
  !!assigneeId && !isUnregisteredAssignee(assigneeId);
 
// Adı yazılmış ama ekipte hesabı olmayan kişi
export const isUnregisteredAssignee = (assigneeId?: string): boolean =>
  !!assigneeId?.startsWith('name:');
 
// ─── Yeni Atamanın İlk Durumu ────────────────────────────────
// Başkasına atanan görev, o kişi kabul edene kadar bekler
export const initialAcceptance = (assigneeId: string, assignedBy: string): TaskAcceptance =>
  hasRegisteredAssignee(assigneeId) && assigneeId !== assignedBy ? 'pending' : 'accepted';
 
// Kabul adımından önce oluşturulmuş eski görevlerde bu alan yoktur
export const isAccepted = (task: Task): boolean =>
  (task.acceptance ?? 'accepted') === 'accepted';
 
export interface TaskPermissions {
  canRespond: boolean;   // Kabul et / reddet
  canWork: boolean;      // Durum ve alt görevleri değiştir
  canManage: boolean;    // Düzenle, yeniden ata, alt görev ekle
  canDelete: boolean;
}
 
// Aynı kurallar firestore.rules dosyasında da vardır, birlikte güncellenmeli
export const getTaskPermissions = (task: Task, uid: string): TaskPermissions => {
  const isLegacy = task.acceptance === undefined;
  const isCreator = task.createdBy === uid;
  const isAssignee = task.assigneeId === uid;
  // Sahibi kayıtlı değilse görevi oluşturan kişi yürütür
  const isWorker = hasRegisteredAssignee(task.assigneeId) ? isAssignee : isCreator;
 
  return {
    canRespond: isAssignee && task.acceptance === 'pending',
    canWork: isWorker && task.acceptance === 'accepted',
    canManage: isCreator && !isLegacy,
    canDelete: isCreator || isLegacy,
  };
};
 
// ─── Verimlilik Hesabına Giren Görevler ──────────────────────
// Yalnızca kişinin kendisine atanmış ve kabul ettiği görevler
export const getMyTasks = (tasks: Task[], uid: string): Task[] =>
  tasks.filter((task) => task.assigneeId === uid && isAccepted(task));
