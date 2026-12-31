// src/types/Task.ts
// LUMINA — Görev (Task) Veri Modelleri
 
// ─── Alt Görev ───────────────────────────────────────────────
export interface SubTask {
  id: string;
  title: string;
  isCompleted: boolean;
}
 
// ─── Dosya Referansı ─────────────────────────────────────────
export interface FileRef {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'document' | 'other';
  uploadedAt: Date;
}
 
// ─── Yorum ───────────────────────────────────────────────────
export interface Comment {
  id: string;
  userId: string;
  userDisplayName: string;
  text: string;
  createdAt: Date;
}
 
// ─── Görev Durumu ────────────────────────────────────────────
export type TaskStatus = 'todo' | 'in_progress' | 'done'; //Yapılacaklar ,yapılıyor,bitti
 
// ─── Görev Önceliği ──────────────────────────────────────────
export type TaskPriority = 'low' | 'medium' | 'high'; //görev önceliği seviyesi
 
// ─── Ekip Rolü ───────────────────────────────────────────────
export type TeamRole = 'manager' | 'dev' | 'design' | 'qa'; //Proje yöneticisi,geliştirici,Tasarımcı,test uzmanı
 
// ─── Atanan Kişinin Yanıtı ───────────────────────────────────
export type TaskAcceptance = 'pending' | 'accepted' | 'rejected';
 
// ─── Ana Görev Modeli ────────────────────────────────────────
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
 
  // Atama
  assigneeId: string;
  assigneeDisplayName: string;
  assigneeRole: TeamRole;
  acceptance?: TaskAcceptance; // Eski görevlerde yoktur
 
  // Tarihler
  deadline: Date;
  createdAt: Date;
  updatedAt: Date;
 
  // İlerleme
  progress: number;        // 0-100 arası
  subtasks: SubTask[];
 
  // İlişkiler
  projectId: string;
  createdBy: string;
  createdByName?: string;
 
  // Ek Veriler
  files: FileRef[];
  comments: Comment[];
 
  // AI tarafından oluşturuldu mu?
  isAiGenerated: boolean;
}
 
// ─── Yeni Görev Oluşturma (AI çıktısından) ──────────────────
export interface CreateTaskInput {
  title: string;
  description: string;
  assigneeId: string;          // Kayıtlı kullanıcının uid'si, yoksa isimden türetilen anahtar
  assigneeDisplayName: string; // @TasarimciAli gibi
  deadline: Date;
  priority: TaskPriority;
  projectId: string;
  subtasks?: Omit<SubTask, 'id'>[];
}
 
// ─── Kanban Kolon Modeli ─────────────────────────────────────
export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  tasks: Task[];
}
 
// ─── Çakışma Uyarı Modeli ───────────────────────────────────
export interface ConflictWarning {
  hasConflict: boolean;
  conflictingTaskId?: string;
  conflictingTaskTitle?: string;
  message?: string;
}
 
// ─── Gemini'den dönen ham görev verisi ──────────────────────
export interface GeminiTaskOutput {
  title: string;
  description: string;
  assignee: string;
  deadline: string;    // "2024-04-25T17:00:00" formatında
  priority: TaskPriority;
  subtasks: string[];  // Alt görev başlıkları
}