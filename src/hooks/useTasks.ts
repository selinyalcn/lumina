// src/hooks/useTasks.ts
// LUMINA — Görev Yönetimi Hook
 
import { useEffect } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { TaskStatus } from '@/types/Task';
 
export const useTasks = (projectId: string) => {
  const {
    tasks,
    loading,
    error,
    subscribeToProject,
    moveTask,
    removeTask,
    getTasksByStatus,
  } = useTaskStore();
 
  useEffect(() => {
    const unsubscribe = subscribeToProject(projectId);
    return () => unsubscribe();
  }, [projectId]);
 
  return {
    tasks,
    loading,
    error,
    moveTask,
    removeTask,
    getTasksByStatus,
    todoTasks: getTasksByStatus('todo'),
    inProgressTasks: getTasksByStatus('in_progress'),
    doneTasks: getTasksByStatus('done'),
  };
};