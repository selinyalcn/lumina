// src/store/registrationStore.ts
// LUMINA — Kayıt Sürüyor mu?
 
import { create } from 'zustand';
 
// Firebase kayıt sırasında oturumu kendiliğinden açar. Kayıt bitene kadar
// ana sayfaya yönlendirilmesin diye bu bilgi tutulur.
export const useRegistrationStore = create<{ isRegistering: boolean }>(() => ({
  isRegistering: false,
}));
