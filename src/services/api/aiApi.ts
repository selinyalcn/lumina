// src/services/api/aiApi.ts
// LUMINA — Uygulamadan Kendi Sunucumuza İstekler
// Gemini anahtarı uygulamada bulunmaz, istekler app/api altındaki uçlara gider
 
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { auth } from '@/services/firebase/firebaseConfig';
import { GeminiTaskOutput, Task } from '@/types/Task';
 
// ─── Sunucu Adresi ───────────────────────────────────────────
const getBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (Platform.OS === 'web') return '';
  // Geliştirirken uçlar, uygulamanın yüklendiği Expo sunucusunda çalışır
  return `http://${Constants.expoConfig?.hostUri}`;
};
 
// ─── İstek Gönder (bağlantı koparsa bir kez daha dener) ──────
const post = async <T>(path: string, body: object): Promise<T> => {
  const token = await auth.currentUser?.getIdToken();
  const send = () =>
    fetch(`${getBaseUrl()}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
 
  let response: Response;
  try {
    response = await send().catch(send);
  } catch (error) {
    console.warn('Sunucuya ulaşılamadı:', error);
    throw new Error('Sunucuya ulaşılamadı. Bağlantını kontrol et.');
  }
 
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error ?? 'Mesaj işlenemedi. Lütfen tekrar deneyin.');
  }
  return data;
};
 
// ─── Şimdiki Zaman (yerel saatle, "yarın" gibi ifadeler için) ─
const getLocalNow = (): string => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60 * 1000);
  const day = now.toLocaleDateString('tr-TR', { weekday: 'long' });
  return `${local.toISOString().slice(0, 19)} (${day})`;
};
 
export const requestTasks = async (
  message: string,
  team: { displayName: string }[]
): Promise<GeminiTaskOutput[]> => {
  const { tasks } = await post<{ tasks: GeminiTaskOutput[] }>('/api/extract-tasks', {
    message,
    team: team.map((member) => member.displayName),
    now: getLocalNow(),
  });
  return tasks;
};
 
export const requestSubtasks = async (
  message: string,
  task: Pick<Task, 'title' | 'subtasks'>
): Promise<string[]> => {
  const { subtasks } = await post<{ subtasks: string[] }>('/api/extract-subtasks', {
    message,
    taskTitle: task.title,
    existing: task.subtasks.map((s) => s.title),
  });
  return subtasks;
};
