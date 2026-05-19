// src/store/userStore.ts
// LUMINA — Kullanıcı Global State
 
import { create } from 'zustand';
import { TeamRole } from '@/types/Task';
 
interface User {
  uid: string;
  displayName: string;
  email: string;
  role: TeamRole;
  efficiencyScore: number;
}
 
interface UserStore {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  clearUser: () => void;
}
 
export const useUserStore = create<UserStore>((set) => ({
  user: null,
  isAuthenticated: false,
 
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  clearUser: () => set({ user: null, isAuthenticated: false }),
}));