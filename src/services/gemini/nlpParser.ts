// src/services/gemini/nlpParser.ts
// LUMINA — Gemini Çıktısını Task Tipine Dönüştürür
 
import { GeminiTaskOutput, CreateTaskInput } from '../../types/Task';
 
// ─── GeminiTaskOutput → CreateTaskInput ──────────────────────
export const parseGeminiOutput = (
  output: GeminiTaskOutput,
  projectId: string,
  assignee: { id: string; displayName: string }
): CreateTaskInput => {
 
  // Tarih string'ini Date objesine çevir
  const deadline = new Date(output.deadline);
 
  // Geçersiz tarihse 3 gün sonrasını kullan
  const finalDeadline = isNaN(deadline.getTime())
    ? new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    : deadline;
 
  // Alt görev string'lerini SubTask formatına çevir
  const subtasks = (output.subtasks ?? []).map((title, index) => ({
    id: `subtask_${Date.now()}_${index}`,
    title,
    isCompleted: false,
  }));
 
  return {
    title: output.title,
    description: output.description,
    assigneeId: assignee.id,
    assigneeDisplayName: assignee.displayName,
    deadline: finalDeadline,
    priority: output.priority,
    projectId,
    subtasks,
  };
};
 