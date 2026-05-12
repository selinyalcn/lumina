// src/services/firebase/firebaseConfig.ts
// LUMINA — Firebase Başlatma ve Yapılandırma
 
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
// @/ yerine göreceli yol
import { FIREBASE_CONFIG } from '../../constants/config';
 
// Firebase'i birden fazla kez başlatmamak için kontrol
const app = getApps().length === 0 ? initializeApp(FIREBASE_CONFIG) : getApp();
 
// Firestore veritabanı
export const db = getFirestore(app);
 
// Authentication
export const auth = getAuth(app);
 
export default app;
 