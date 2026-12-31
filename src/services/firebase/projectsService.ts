// src/services/firebase/projectsService.ts
// LUMINA — Proje İşlemleri (Firestore)
 
import {
  addDoc, collection, doc, getDocs, onSnapshot, query,
  serverTimestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { COLLECTIONS } from '@/constants/config';
import { Project } from '@/types/Project';
 
// ─── Proje Oluştur ───────────────────────────────────────────
export const createProject = async (name: string, createdBy: string): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.PROJECTS), {
    name,
    createdBy,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};
 
// ─── Projeyi Yeniden Adlandır ────────────────────────────────
export const renameProject = (projectId: string, name: string): Promise<void> =>
  updateDoc(doc(db, COLLECTIONS.PROJECTS, projectId), { name });
 
// ─── Projeyi Görevleriyle Birlikte Sil ───────────────────────
export const deleteProject = async (projectId: string): Promise<void> => {
  const tasks = await getDocs(
    query(collection(db, COLLECTIONS.TASKS), where('projectId', '==', projectId))
  );
 
  // Bir toplu işlem en fazla 500 kayıt alır. Proje en son silinir,
  // çünkü görev silme yetkisi proje sahipliğine bakar
  const refs = [...tasks.docs.map((d) => d.ref), doc(db, COLLECTIONS.PROJECTS, projectId)];
  for (let i = 0; i < refs.length; i += 500) {
    const batch = writeBatch(db);
    refs.slice(i, i + 500).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
};
 
// ─── Projeleri Gerçek Zamanlı Dinle ──────────────────────────
// isFromServer: internet yokken liste boş gelebilir, bu projelerin silindiği anlamına gelmez
export const subscribeToProjects = (
  onUpdate: (projects: Project[], isFromServer: boolean) => void
) =>
  onSnapshot(
    collection(db, COLLECTIONS.PROJECTS),
    (snapshot) => {
      const projects = snapshot.docs.map((d) => ({
        id: d.id,
        name: d.data().name,
        createdBy: d.data().createdBy,
      }));
      onUpdate(
        projects.sort((a, b) => a.name.localeCompare(b.name, 'tr')),
        !snapshot.metadata.fromCache
      );
    },
    (error) => console.error('Proje dinleme hatası:', error)
  );
