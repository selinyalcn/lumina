// src/services/firebase/firebaseConfig.ts
// LUMINA — Firebase Başlatma ve Yapılandırma
 
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
// @ts-expect-error getReactNativePersistence yalnızca telefon paketinde var, web tiplerinde tanımlı değil
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
// @/ yerine göreceli yol
import { FIREBASE_CONFIG } from '../../constants/config';
 
// Firebase'i birden fazla kez başlatmamak için kontrol
const isFirstLoad = getApps().length === 0;
const app = isFirstLoad ? initializeApp(FIREBASE_CONFIG) : getApp();
 
// Firestore veritabanı — telefonda sürekli açık akış bazı ağlarda kopuyor,
// bu yüzden kısa isteklerle çalışan long polling kullanılır
export const db = isFirstLoad && Platform.OS !== 'web'
  ? initializeFirestore(app, { experimentalForceLongPolling: true })
  : getFirestore(app);
 
// Authentication — telefonda oturum AsyncStorage'da saklanır, uygulama kapansa da açık kalır
export const auth = isFirstLoad && Platform.OS !== 'web'
  ? initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })
  : getAuth(app);
 
export default app;
 