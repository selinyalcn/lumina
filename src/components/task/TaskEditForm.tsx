// src/components/task/TaskEditForm.tsx
// LUMINA — Görev Düzenleme (yalnızca görevi oluşturan)
 
import React, { useState } from 'react';
import {
  ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { getTaskWarning } from '@/algorithms/conflictDetector';
import { colors, getPriorityColor } from '@/constants/colors';
import { useSettingsStore } from '@/store/settingsStore';
import { useTaskStore } from '@/store/taskStore';
import { Task, TaskPriority } from '@/types/Task';
import { DeadlineStep, shiftDeadline } from '@/utils/dateUtils';
import { priorityLabel } from '@/utils/taskUtils';
 
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];
const STEPS: { step: DeadlineStep; label: string }[] = [
  { step: 'day', label: 'gün' },
  { step: 'week', label: 'hafta' },
  { step: 'hour', label: 'saat' },
  { step: 'quarter', label: '15 dk' },
];
 
interface TaskEditFormProps {
  task: Task;
  // Kaydedildiyse true döner
  onSave: (updates: Partial<Task>) => Promise<boolean>;
  onClose: () => void;
}
 
const TaskEditForm: React.FC<TaskEditFormProps> = ({ task, onSave, onClose }) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [priority, setPriority] = useState(task.priority);
  const [deadline, setDeadline] = useState(new Date(task.deadline));
  const [isSaving, setIsSaving] = useState(false);
 
  // Yeni teslim zamanı, kişinin diğer görevleriyle çakışıyor mu?
  const allTasks = useTaskStore((state) => state.tasks);
  const conflictCheck = useSettingsStore((state) => state.conflictCheck);
  const otherTasks = allTasks.filter((t) => t.id !== task.id);
  const warning = conflictCheck
    ? getTaskWarning({ deadline, assigneeId: task.assigneeId }, otherTasks)
    : null;
 
  const handleSave = async () => {
    if (!title.trim() || isSaving) return;
    setIsSaving(true);
    const isSaved = await onSave({
      title: title.trim(), description: description.trim(), priority, deadline,
    });
    setIsSaving(false);
    if (isSaved) onClose();
  };
 
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>✏️ Görevi düzenle</Text>
 
      <TextInput
        style={styles.input} value={title} onChangeText={setTitle}
        placeholder="Başlık" placeholderTextColor={colors.textMuted} maxLength={120}
      />
      <TextInput
        style={styles.input} value={description} onChangeText={setDescription}
        placeholder="Açıklama" placeholderTextColor={colors.textMuted} maxLength={500} multiline
      />
 
      <Text style={styles.label}>🎯 Öncelik</Text>
      <View style={styles.row}>
        {PRIORITIES.map((value) => (
          <TouchableOpacity
            key={value}
            style={[styles.option, priority === value && { borderColor: getPriorityColor(value) }]}
            onPress={() => setPriority(value)}
          >
            <Text style={{ color: priority === value ? getPriorityColor(value) : colors.textSecondary }}>
              {priorityLabel(value)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
 
      <Text style={styles.label}>📅 Teslim</Text>
      <Text style={styles.deadline}>
        {deadline.toLocaleString('tr-TR', {
          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        })}
      </Text>
      <View style={styles.steps}>
        {STEPS.map(({ step, label }) => (
          <View key={step} style={styles.step}>
            <TouchableOpacity
              style={styles.stepBtn}
              accessibilityLabel={`1 ${label} geri`}
              onPress={() => setDeadline((current) => shiftDeadline(current, step, -1))}
            >
              <Text style={styles.stepText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.label}>{label}</Text>
            <TouchableOpacity
              style={styles.stepBtn}
              accessibilityLabel={`1 ${label} ileri`}
              onPress={() => setDeadline((current) => shiftDeadline(current, step, 1))}
            >
              <Text style={styles.stepText}>+</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
      {warning && <Text style={styles.warning}>{warning.message}</Text>}
 
      <View style={styles.row}>
        <TouchableOpacity style={styles.option} onPress={onClose}>
          <Text style={{ color: colors.textSecondary }}>Vazgeç</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={isSaving}>
          {isSaving
            ? <ActivityIndicator size="small" color={colors.textPrimary} />
            : <Text style={styles.saveText}>Kaydet</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
};
 
const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 16, gap: 12,
    borderWidth: 1, borderColor: colors.primary,
  },
  heading: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
  input: {
    color: colors.textPrimary, backgroundColor: colors.surfaceElevated,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14,
  },
  label: { color: colors.textSecondary, fontSize: 13 },
  row: { flexDirection: 'row', gap: 8 },
  option: {
    flex: 1, padding: 10, borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: colors.divider,
  },
  deadline: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
  steps: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  step: {
    flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', borderRadius: 10, backgroundColor: colors.surfaceElevated,
  },
  stepBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: colors.primary, fontSize: 20, fontWeight: '700' },
  warning: { color: colors.warning, fontSize: 13, fontWeight: '600' },
  saveBtn: { flex: 1, padding: 10, borderRadius: 10, alignItems: 'center', backgroundColor: colors.success },
  saveText: { color: colors.textPrimary, fontWeight: '700' },
});
 
export default TaskEditForm;
