// src/store/taskStore.ts
// LUMINA — Global Task State (Zustand)
 
import { create } from 'zustand';
import { Task, CreateTaskInput, TaskStatus } from '@/types/Task';
import {
  createTask,
  updateTaskStatus,
  deleteTask,
  subscribeToTasks,
} from '@/services/firebase/tasksService';
 
// Kişi belirtilmemiş görev için önerilen ekip üyesi
export interface AssigneeSuggestion {
  uid: string;
  displayName: string;
}
 
// AI'dan gelen, gönderilmeyi bekleyen görev
export interface PendingTask {
  key: string;
  task: CreateTaskInput;
  suggestion: AssigneeSuggestion | null;
}
 
interface TaskStore {
  // ─── State ───────────────────────────────────────────────
  tasks: Task[];
  loading: boolean;
  error: string | null;
  pendingTasks: PendingTask[];  // Bir mesajdan kişi başına bir görev çıkabilir
 
  // ─── Actions ─────────────────────────────────────────────
  setTasks: (tasks: Task[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
 
  // Gerçek zamanlı dinleyici başlat
  subscribe: () => () => void;
 
  // AI'dan gelen görevleri gönderilmeyi bekleyenlere ekle
  addPendingTasks: (items: Omit<PendingTask, 'key'>[]) => void;
 
  // Bekleyen görevi kaydet (kaydedildiyse true döner)
  approvePendingTask: (key: string, createdBy: string, createdByName: string) => Promise<boolean>;
 
  // Bekleyen görevden vazgeç
  rejectPendingTask: (key: string) => void;
 
  // Önerilen kişiyi bekleyen göreve ata
  acceptSuggestion: (key: string) => void;
 
  // Görev durumunu güncelle (Kanban kolonu)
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
  pendingTasks: [],
 
  // ─── Setters ─────────────────────────────────────────────
  setTasks: (tasks) => set({ tasks }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
 
  // ─── Firebase Gerçek Zamanlı Dinleyici ───────────────────
  subscribe: () => {
    set({ loading: true, error: null });
    const unsubscribe = subscribeToTasks((tasks) => {
      set({ tasks, loading: false });
    }, () => {
      set({ loading: false, error: 'Görevler yüklenemedi. Firestore kurallarını kontrol et.' });
    });
    return unsubscribe;
  },
 
  // ─── AI Görev Gönderme Akışı ─────────────────────────────
  addPendingTasks: (items) => {
    const stamp = Date.now();
    const added = items.map((item, i) => ({ ...item, key: `${stamp}_${i}` }));
    set({ pendingTasks: [...get().pendingTasks, ...added] });
  },
 
  acceptSuggestion: (key) => {
    set({
      pendingTasks: get().pendingTasks.map((item) =>
        item.key === key && item.suggestion
          ? {
              ...item,
              suggestion: null,
              task: {
                ...item.task,
                assigneeId: item.suggestion.uid,
                assigneeDisplayName: `@${item.suggestion.displayName}`,
              },
            }
          : item
      ),
    });
  },
 
  approvePendingTask: async (key, createdBy, createdByName) => {
    const item = get().pendingTasks.find((p) => p.key === key);
    if (!item) return false;
 
    // Kartı hemen kapat: butona iki kez basılırsa görev iki kez oluşmasın
    get().rejectPendingTask(key);
    try {
      await createTask(item.task, createdBy, createdByName);
      return true;
    } catch (error) {
      // Kaydedilemedi, kullanıcı tekrar deneyebilsin diye kartı geri getir
      set({ pendingTasks: [...get().pendingTasks, item] });
      return false;
    }
  },
 
  rejectPendingTask: (key) => {
    set({ pendingTasks: get().pendingTasks.filter((p) => p.key !== key) });
  },
 
  // ─── Kanban Kolonunu Değiştir ──────────────────────────────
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