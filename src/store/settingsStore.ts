// src/store/settingsStore.ts
// LUMINA — Kullanıcı Ayarları (telefonda saklanır)
 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { APP_CONFIG } from '@/constants/config';
 
const STORAGE_KEY = 'lumina.settings';
 
interface SettingsStore {
  conflictCheck: boolean;  // Çakışma ve günlük limit uyarısı
  autoDelegate: boolean;   // Kişi belirtilmemiş görevde öneri
 
  loadSettings: () => Promise<void>;
  setConflictCheck: (value: boolean) => void;
  setAutoDelegate: (value: boolean) => void;
}
 
export const useSettingsStore = create<SettingsStore>((set, get) => {
  const save = () => {
    const { conflictCheck, autoDelegate } = get();
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ conflictCheck, autoDelegate }))
      .catch((error) => console.error('Ayar kaydetme hatası:', error));
  };
 
  return {
    conflictCheck: APP_CONFIG.CONFLICT_CHECK,
    autoDelegate: APP_CONFIG.AI_AUTO_DELEGATE,
 
    loadSettings: async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) set(JSON.parse(saved));
      } catch (error) {
        console.error('Ayar okuma hatası:', error);
      }
    },
 
    setConflictCheck: (conflictCheck) => { set({ conflictCheck }); save(); },
    setAutoDelegate: (autoDelegate) => { set({ autoDelegate }); save(); },
  };
});
