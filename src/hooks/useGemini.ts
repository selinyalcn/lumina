// src/hooks/useGemini.ts
// LUMINA — Gemini AI Custom Hook
 
import { useState } from 'react';
import { extractTaskFromMessage } from '@/services/gemini/geminiClient';
import { parseGeminiOutput } from '@/services/gemini/nlpParser';
import { getAllUsers } from '@/services/firebase/usersService';
import { resolveAssigneeId } from '@/algorithms/autoDelegation';
import { useTaskStore } from '@/store/taskStore';
 
interface UseGeminiReturn {
  isLoading: boolean;
  error: string | null;
  processMessage: (message: string, projectId: string) => Promise<void>;
  clearError: () => void;
}
 
export const useGemini = (): UseGeminiReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setPendingTask } = useTaskStore();
 
  // ─── Kullanıcı Mesajını İşle ─────────────────────────────
  const processMessage = async (
    message: string,
    projectId: string
  ) => {
    if (!message.trim()) return;
 
    try {
      setIsLoading(true);
      setError(null);
 
      // 1. Gemini API'ye gönder → JSON döner
      const geminiOutput = await extractTaskFromMessage(message);
 
      // 2. @isim bilgisini kayıtlı kullanıcıyla eşleştir
      const users = await getAllUsers();
      const assigneeId = resolveAssigneeId(geminiOutput.assignee, users);
 
      // 3. JSON'u CreateTaskInput'a dönüştür
      const taskInput = parseGeminiOutput(geminiOutput, projectId, assigneeId);
 
      // 4. Store'a gönder (çakışma kontrolü burada yapılır)
      setPendingTask(taskInput);
 
    } catch (err) {
      setError('Mesaj işlenemedi. Lütfen tekrar deneyin.');
      console.error('useGemini error:', err);
    } finally {
      setIsLoading(false);
    }
  };
 
  const clearError = () => setError(null);
 
  return { isLoading, error, processMessage, clearError };
};