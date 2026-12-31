// src/hooks/useGemini.ts
// LUMINA — Gemini AI Custom Hook
 
import { useState } from 'react';
import { requestTasks } from '@/services/api/aiApi';
import { parseGeminiOutput } from '@/services/gemini/nlpParser';
import { getAllUsers } from '@/services/firebase/usersService';
import { findBestAssignee, findUserByName, resolveAssigneeId } from '@/algorithms/autoDelegation';
import { splitAssignees } from '@/utils/nameUtils';
import { AssigneeSuggestion, useTaskStore } from '@/store/taskStore';
import { useSettingsStore } from '@/store/settingsStore';
 
interface UseGeminiReturn {
  isLoading: boolean;
  error: string | null;
  processMessage: (message: string, projectId: string) => Promise<boolean>; // Kart hazırsa true
  clearError: () => void;
}
 
export const useGemini = (): UseGeminiReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addPendingTasks } = useTaskStore();
 
  // ─── Kullanıcı Mesajını İşle ─────────────────────────────
  const processMessage = async (
    message: string,
    projectId: string
  ): Promise<boolean> => {
    if (!message.trim()) return false;
 
    try {
      setIsLoading(true);
      setError(null);
 
      // 1. Ekibi al: Gemini isimleri kayıtlı kişilerle eşleştirebilsin
      const users = (await getAllUsers()).filter((u) => u.displayName);
 
      // 2. Sunucumuz üzerinden Gemini'ye gönder → kişi başına bir görev döner
      const outputs = await requestTasks(message, users);
 
      const items = outputs.flatMap((output) => {
        // Gemini yine de bir göreve iki kişi yazarsa kişi başına ayır
        const names = splitAssignees(output.assignee);
        return (names.length > 0 ? names : ['Atanmadı']).map((name) => {
          // 3. İsmi kayıtlı kullanıcıyla eşleştir ve göreve dönüştür
          const user = findUserByName(name, users);
          const task = parseGeminiOutput(output, projectId, {
            id: resolveAssigneeId(name, users),
            displayName: user ? `@${user.displayName}` : name,
          });
 
          // 4. Kişi belirtilmemişse role ve iş yüküne göre öneri bul
          let suggestion: AssigneeSuggestion | null = null;
          if (!task.assigneeId && useSettingsStore.getState().autoDelegate) {
            const { tasks } = useTaskStore.getState();
            const uid = findBestAssignee(`${task.title} ${task.description}`, users, tasks);
            const suggested = users.find((u) => u.uid === uid);
            if (suggested) suggestion = { uid: suggested.uid, displayName: suggested.displayName };
          }
          return { task, suggestion };
        });
      });
 
      // 5. Kullanıcının onayına sun
      addPendingTasks(items);
      return true;
 
    } catch (err) {
      setError((err as Error).message);
      console.warn('useGemini error:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };
 
  const clearError = () => setError(null);
 
  return { isLoading, error, processMessage, clearError };
};