// src/services/firebase/usersService.ts
// LUMINA — Kullanıcı CRUD İşlemleri
 
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { COLLECTIONS } from '@/constants/config';
import { TeamRole } from '@/types/Task';
import { normalizeName } from '@/utils/nameUtils';
 
export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: TeamRole;
  efficiencyScore: number;
  createdAt: any;
}
 
// ─── Kullanıcı Profili Getir ──────────────────────────────────
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const docRef = doc(db, COLLECTIONS.USERS, uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { uid: docSnap.id, ...docSnap.data() } as UserProfile;
    }
    return null;
  } catch (error) {
    console.error('Kullanıcı getirme hatası:', error);
    return null;
  }
};
 
// ─── Kullanıcı Profili Oluştur ────────────────────────────────
export const createUserProfile = async (
  uid: string,
  displayName: string,
  email: string,
  role: TeamRole
): Promise<void> => {
  try {
    await setDoc(doc(db, COLLECTIONS.USERS, uid), {
      displayName,
      email,
      role,
      efficiencyScore: 0,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Kullanıcı oluşturma hatası:', error);
    throw error;
  }
};
 
// ─── Verimlilik Skorunu Güncelle ──────────────────────────────
export const updateEfficiencyScore = async (
  uid: string,
  score: number
): Promise<void> => {
  try {
    await updateDoc(doc(db, COLLECTIONS.USERS, uid), {
      efficiencyScore: score,
    });
  } catch (error) {
    console.error('Skor güncelleme hatası:', error);
  }
};
 
// ─── Bu İsimle Kayıtlı Biri Var mı? ──────────────────────────
// Görevler isimle atandığı için her isim bir kez kullanılabilir
export const isDisplayNameTaken = async (displayName: string): Promise<boolean> => {
  const name = normalizeName(displayName);
  const snapshot = await getDocs(collection(db, COLLECTIONS.USERS));
  return snapshot.docs.some((d) => normalizeName(d.data().displayName ?? '') === name);
};
 
// ─── Tüm Ekip Üyelerini Getir ────────────────────────────────
export const getAllUsers = async (): Promise<UserProfile[]> => {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.USERS));
    return snapshot.docs.map((d) => ({
      uid: d.id,
      ...d.data(),
    })) as UserProfile[];
  } catch (error) {
    console.error('Kullanıcılar getirme hatası:', error);
    return [];
  }
};