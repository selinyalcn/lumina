// src/store/uiStore.ts
// LUMINA — UI Global State
 
import { create } from 'zustand';
 
interface UIStore {
  isLoading: boolean;
  toastMessage: string | null;
  toastType: 'success' | 'error' | 'warning' | null;
 
  setLoading: (loading: boolean) => void;
  showToast: (message: string, type: 'success' | 'error' | 'warning') => void;
  clearToast: () => void;
}
 
export const useUIStore = create<UIStore>((set) => ({
  isLoading: false,
  toastMessage: null,
  toastType: null,
 
  setLoading: (loading) => set({ isLoading: loading }),
 
  showToast: (message, type) => {
    set({ toastMessage: message, toastType: type });
    // 3 saniye sonra otomatik kapat
    setTimeout(() => set({ toastMessage: null, toastType: null }), 3000);
  },
 
  clearToast: () => set({ toastMessage: null, toastType: null }),
}));