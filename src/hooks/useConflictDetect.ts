// src/hooks/useConflictDetect.ts
// LUMINA — Çakışma Tespit Hook
 
import { useTaskStore } from '@/store/taskStore';
import { detectConflict, checkWorkloadLimit } from '@/algorithms/conflictDetector';
import { ConflictWarning } from '@/types/Task';
 
export const useConflictDetect = () => {
  const { tasks } = useTaskStore();
 
  const checkConflict = (
    deadline: Date,
    assigneeId: string
  ): ConflictWarning => {
    return detectConflict(deadline, assigneeId, tasks);
  };
 
  const checkWorkload = (
    deadline: Date,
    assigneeId: string
  ): boolean => {
    return checkWorkloadLimit(deadline, assigneeId, tasks);
  };
 
  return { checkConflict, checkWorkload };
};
 