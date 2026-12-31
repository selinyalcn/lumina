// src/components/task/AiSubtaskForm.tsx
// LUMINA — Var Olan Göreve AI ile Alt Görev Ekleme
 
import React, { useState } from 'react';
import {
  ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { colors } from '@/constants/colors';
import { requestSubtasks } from '@/services/api/aiApi';
import { updateTask } from '@/services/firebase/tasksService';
import { Task } from '@/types/Task';
import { applySubtasks } from '@/utils/taskUtils';
 
const AiSubtaskForm: React.FC<{ task: Task }> = ({ task }) => {
  const [message, setMessage] = useState('');
  const [proposal, setProposal] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
 
  const handleAsk = async () => {
    if (!message.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      setProposal(await requestSubtasks(message, task));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };
 
  const handleAdd = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      const added = proposal.map((title, i) => ({
        id: `subtask_${Date.now()}_${i}`,
        title,
        isCompleted: false,
      }));
      await updateTask(task.id, applySubtasks(task, [...task.subtasks, ...added]));
      setProposal([]);
      setMessage('');
    } catch {
      setError('Alt görevler kaydedilemedi. Tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };
 
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🤖 AI ile alt görev ekle</Text>
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          value={message}
          onChangeText={setMessage}
          placeholder="Örn: ödeme testini de ekle"
          placeholderTextColor={colors.textMuted}
          maxLength={300}
          multiline
        />
        <TouchableOpacity style={styles.askBtn} onPress={handleAsk} disabled={isLoading}>
          {isLoading
            ? <ActivityIndicator size="small" color={colors.textPrimary} />
            : <Text style={styles.btnText}>Hazırla</Text>}
        </TouchableOpacity>
      </View>
 
      {proposal.length > 0 && (
        <View style={styles.proposal}>
          {proposal.map((title, i) => (
            <Text key={i} style={styles.item}>• {title}</Text>
          ))}
          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setProposal([])}>
              <Text style={styles.cancelText}>Vazgeç</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd} disabled={isLoading}>
              <Text style={styles.btnText}>Göreve ekle</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};
 
const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 16, gap: 12,
    borderWidth: 1, borderColor: colors.border,
  },
  title: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1, color: colors.textPrimary, backgroundColor: colors.surfaceElevated,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14,
  },
  askBtn: {
    minWidth: 84, alignItems: 'center', justifyContent: 'center',
    borderRadius: 10, backgroundColor: colors.primary,
  },
  proposal: { gap: 8, padding: 12, borderRadius: 10, backgroundColor: colors.primary + '22' },
  item: { color: colors.textPrimary, fontSize: 14 },
  cancelBtn: {
    flex: 1, padding: 10, borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: colors.divider,
  },
  cancelText: { color: colors.textSecondary, fontWeight: '600' },
  addBtn: { flex: 1, padding: 10, borderRadius: 10, alignItems: 'center', backgroundColor: colors.success },
  btnText: { color: colors.textPrimary, fontSize: 13, fontWeight: '700' },
  error: { color: colors.danger, fontSize: 13 },
});
 
export default AiSubtaskForm;
