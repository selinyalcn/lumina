// src/store/projectStore.ts
// LUMINA — Projeler ve Seçili Proje (Zustand)
 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { DEFAULT_PROJECT } from '@/constants/config';
import {
  createProject, deleteProject, renameProject, subscribeToProjects,
} from '@/services/firebase/projectsService';
import { Project } from '@/types/Project';
 
const STORAGE_KEY = 'lumina.selectedProject';
 
interface ProjectStore {
  projects: Project[];
  selectedId: string;
  isLoaded: boolean; // Liste sunucudan geldi mi?
 
  subscribe: () => () => void;
  loadSelected: () => Promise<void>;
  selectProject: (id: string) => void;
  // Proje oluşturur ve seçer (kaydedildiyse true döner)
  addProject: (name: string, createdBy: string) => Promise<boolean>;
  renameSelected: (name: string) => Promise<boolean>;
  // Seçili projeyi görevleriyle birlikte siler
  deleteSelected: () => Promise<boolean>;
}
 
export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [DEFAULT_PROJECT],
  selectedId: DEFAULT_PROJECT.id,
  isLoaded: false,
 
  subscribe: () =>
    subscribeToProjects((list, isFromServer) => {
      const projects = [DEFAULT_PROJECT, ...list];
      set({ projects });
      if (!isFromServer) return;
 
      // Seçili proje gerçekten silindiyse varsayılana dön
      set({ isLoaded: true });
      if (!projects.some((p) => p.id === get().selectedId)) {
        set({ selectedId: DEFAULT_PROJECT.id });
      }
    }),
 
  loadSelected: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      const { isLoaded, projects } = get();
      const isDeleted = isLoaded && !projects.some((p) => p.id === saved);
      if (saved && !isDeleted) set({ selectedId: saved });
    } catch (error) {
      console.error('Seçili proje okunamadı:', error);
    }
  },
 
  selectProject: (id) => {
    set({ selectedId: id });
    AsyncStorage.setItem(STORAGE_KEY, id)
      .catch((error) => console.error('Seçili proje kaydedilemedi:', error));
  },
 
  addProject: async (name, createdBy) => {
    try {
      get().selectProject(await createProject(name, createdBy));
      return true;
    } catch (error) {
      console.error('Proje oluşturma hatası:', error);
      return false;
    }
  },
 
  renameSelected: async (name) => {
    try {
      await renameProject(get().selectedId, name);
      return true;
    } catch (error) {
      console.error('Proje adlandırma hatası:', error);
      return false;
    }
  },
 
  deleteSelected: async () => {
    try {
      await deleteProject(get().selectedId);
      get().selectProject(DEFAULT_PROJECT.id);
      return true;
    } catch (error) {
      console.error('Proje silme hatası:', error);
      return false;
    }
  },
}));
