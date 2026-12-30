// src/store/taskStore.ts
// LUMINA — Global Task State (Zustand)
 
import { create } from 'zustand';
import { Task, CreateTaskInput, TaskStatus, ConflictWarning } from '@/types/Task';
import {
  createTask,
  updateTaskStatus,
  deleteTask,
  subscribeToTasks,
} from '@/services/firebase/tasksService';
import { detectConflict, checkWorkloadLimit } from '@/algorithms/conflictDetector';
 
interface TaskStore {
  // ─── State ───────────────────────────────────────────────
  tasks: Task[];
  loading: boolean;
  error: string | null;
  pendingTask: CreateTaskInput | null;      // AI'dan gelen, onay bekleyen görev
  conflictWarning: ConflictWarning | null;  // Çakışma uyarısı
 
  // ─── Actions ─────────────────────────────────────────────
  setTasks: (tasks: Task[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
 
  // Gerçek zamanlı dinleyici başlat
  subscribeToProject: (projectId: string) => () => void;
 
  // AI'dan gelen görevi onayla
  approvePendingTask: (createdBy: string) => Promise<void>;
 
  // AI'dan gelen görevi reddet
  rejectPendingTask: () => void;
 
  // AI çıktısından görev oluştur (çakışma kontrolü dahil)
  setPendingTask: (task: CreateTaskInput) => void;
 
  // Görev durumunu güncelle (Kanban drag & drop)
  moveTask: (taskId: string, newStatus: TaskStatus) => Promise<void>;
 
  // Görev sil
  removeTask: (taskId: string) => Promise<void>;
 
  // Kolonlara göre görevleri getir
  getTasksByStatus: (status: TaskStatus) => Task[];
}
 
export const useTaskStore = create<TaskStore>((set, get) => ({
  // ─── Initial State ────────────────────────────────────────
  tasks: [],
  loading: false,
  error: null,
  pendingTask: null,
  conflictWarning: null,
 
  // ─── Setters ─────────────────────────────────────────────
  setTasks: (tasks) => set({ tasks }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
 
  // ─── Firebase Gerçek Zamanlı Dinleyici ───────────────────
  subscribeToProject: (projectId) => {
    set({ loading: true, error: null });
    const unsubscribe = subscribeToTasks(projectId, (tasks) => {
      set({ tasks, loading: false });
    }, () => {
      set({ loading: false, error: 'Görevler yüklenemedi. Firestore kurallarını kontrol et.' });
    });
    return unsubscribe;
  },
 
  // ─── AI Görev Onay Akışı ─────────────────────────────────
  setPendingTask: (task) => {
    const { tasks } = get();
    const { assigneeId } = task;
 
    // Kimseye atanmamış görevde çakışma aranmaz
    if (!assigneeId) {
      set({ pendingTask: task, conflictWarning: null });
      return;
    }
 
    // Çakışma kontrolü
    const conflict = detectConflict(task.deadline, assigneeId, tasks);
 
    // İş yükü kontrolü
    const isOverloaded = checkWorkloadLimit(task.deadline, assigneeId, tasks);
 
    if (isOverloaded && !conflict.hasConflict) {
      set({
        pendingTask: task,
        conflictWarning: {
          hasConflict: true,
          message: '⚠️ Bu kişinin o gün zaten 3 görevi var!',
        },
      });
    } else {
      set({
        pendingTask: task,
        conflictWarning: conflict.hasConflict ? conflict : null,
      });
    }
  },
 
  // ─── Onayla ──────────────────────────────────────────────
  approvePendingTask: async (createdBy) => {
    const { pendingTask } = get();
    if (!pendingTask) return;
 
    try {
      set({ loading: true });
      await createTask(pendingTask, createdBy);
      set({ pendingTask: null, conflictWarning: null, loading: false });
    } catch (error) {
      set({ error: 'Görev oluşturulamadı.', loading: false });
    }
  },
 
  // ─── Reddet ──────────────────────────────────────────────
  rejectPendingTask: () => {
    set({ pendingTask: null, conflictWarning: null });
  },
 
  // ─── Kanban Sürükle & Bırak ──────────────────────────────
  moveTask: async (taskId, newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
    } catch (error) {
      set({ error: 'Görev güncellenemedi.' });
    }
  },
 
  // ─── Görev Sil ───────────────────────────────────────────
  removeTask: async (taskId) => {
    try {
      await deleteTask(taskId);
    } catch (error) {
      set({ error: 'Görev silinemedi.' });
    }
  },
 
  // ─── Kolonlara Göre Filtrele ─────────────────────────────
  getTasksByStatus: (status) => {
    return get().tasks.filter((task) => task.status === status);
  },
}));