// src/hooks/useEfficiencyScore.ts
// LUMINA — Verimlilik Skoru Hook
 
import { useTaskStore } from '@/store/taskStore';
import { calculateEfficiency, EfficiencyResult } from '@/algorithms/efficiencyCalculator';
 
export const useEfficiencyScore = (): EfficiencyResult => {
  const { tasks } = useTaskStore();
  return calculateEfficiency(tasks);
};