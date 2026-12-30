// src/services/firebase/tasksService.ts
// LUMINA — Görev CRUD İşlemleri (Firestore)
 
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  Timestamp,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { Task, CreateTaskInput, TaskStatus } from '../../types/Task';
import { COLLECTIONS } from '../../constants/config';
 
// ─── Firestore Timestamp → Date ──────────────────────────────
const toDate = (value: unknown): Date =>
  value instanceof Timestamp ? value.toDate() : new Date(value as string | number | Date);
 
// ─── Firestore Dokümanı → Task ───────────────────────────────
const docToTask = (d: QueryDocumentSnapshot): Task => {
  // 'estimate': sunucu saati henüz gelmediyse null yerine tahmini zaman döner
  const data = d.data({ serverTimestamps: 'estimate' });
  return {
    id: d.id,
    ...data,
    deadline: toDate(data.deadline),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  } as Task;
};
 
// ─── Görev Oluştur ───────────────────────────────────────────
export const createTask = async (
  input: CreateTaskInput,
  createdBy: string
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, COLLECTIONS.TASKS), {
      ...input,
      status: 'todo' as TaskStatus,
      progress: 0,
      files: [],
      comments: [],
      subtasks: input.subtasks?.map((s, i) => ({
        id: `subtask_${i}`,
        title: s.title,
        isCompleted: false,
      })) ?? [],
      isAiGenerated: true,
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Görev oluşturma hatası:', error);
    throw error;
  }
};
 
// ─── Görev Güncelle ──────────────────────────────────────────
export const updateTask = async (
  taskId: string,
  updates: Partial<Task>
): Promise<void> => {
  try {
    const taskRef = doc(db, COLLECTIONS.TASKS, taskId);
    await updateDoc(taskRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Görev güncelleme hatası:', error);
    throw error;
  }
};
 
// ─── Görev Durumunu Güncelle (Kanban sürükle-bırak) ─────────
export const updateTaskStatus = async (
  taskId: string,
  newStatus: TaskStatus
): Promise<void> => {
  await updateTask(taskId, { status: newStatus });
};
 
// ─── Görev Sil ───────────────────────────────────────────────
export const deleteTask = async (taskId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.TASKS, taskId));
  } catch (error) {
    console.error('Görev silme hatası:', error);
    throw error;
  }
};
 
// ─── Projeye Ait Görevleri Getir (Tek Seferlik) ─────────────
export const getTasksByProject = async (projectId: string): Promise<Task[]> => {
  try {
    const q = query(
      collection(db, COLLECTIONS.TASKS),
      where('projectId', '==', projectId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(docToTask);
  } catch (error) {
    console.error('Görevleri getirme hatası:', error);
    throw error;
  }
};
 
// ─── Gerçek Zamanlı Dinleyici (Kanban anlık güncelleme) ──────
export const subscribeToTasks = (
  projectId: string,
  onUpdate: (tasks: Task[]) => void,
  onError?: (error: Error) => void
) => {
  const q = query(
    collection(db, COLLECTIONS.TASKS),
    where('projectId', '==', projectId)
  );
 
  // onSnapshot → Firestore'da değişiklik olunca otomatik tetiklenir
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const tasks = snapshot.docs.map(docToTask);
    onUpdate(tasks);
  }, (error) => {
    console.error('Görev dinleme hatası:', error);
    onError?.(error);
  });
 
  // Bileşen kapanınca dinleyiciyi durdur
  return unsubscribe;
};