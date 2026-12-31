// src/components/chat/TaskPreviewCard.tsx
// LUMINA — AI Görev Önizleme Kartı
 
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, getPriorityColor } from '@/constants/colors';
import { getTaskWarning } from '@/algorithms/conflictDetector';
import { useSettingsStore } from '@/store/settingsStore';
import { PendingTask, useTaskStore } from '@/store/taskStore';
import { isUnregisteredAssignee } from '@/utils/taskPermissions';
import { priorityLabel } from '@/utils/taskUtils';
 
interface TaskPreviewCardProps {
  item: PendingTask;
  onApprove: () => void;
  onReject: () => void;
  onAcceptSuggestion: () => void;
}
 
const TaskPreviewCard: React.FC<TaskPreviewCardProps> = ({
  item: { task, suggestion },
  onApprove,
  onReject,
  onAcceptSuggestion,
}) => {
  const existingTasks = useTaskStore((state) => state.tasks);
  const conflictCheck = useSettingsStore((state) => state.conflictCheck);
  const warning = conflictCheck ? getTaskWarning(task, existingTasks) : null;
 
  return (
    <View style={styles.card}>
      {warning && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>{warning.message}</Text>
        </View>
      )}
      {isUnregisteredAssignee(task.assigneeId) && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            ⚠️ {task.assigneeDisplayName} ekipte kayıtlı değil, ona kabul isteği gitmez.
          </Text>
        </View>
      )}
 
      <Text style={styles.title}>{task.title}</Text>
      <Text style={styles.description}>{task.description}</Text>
 
      <View style={styles.row}>
        <Text style={styles.label}>👤 Atanan:</Text>
        <Text style={styles.value}>{task.assigneeDisplayName}</Text>
      </View>
 
      {suggestion && (
        <View style={styles.suggestionRow}>
          <Text style={styles.suggestionText}>💡 Önerilen: {suggestion.displayName}</Text>
          <TouchableOpacity style={styles.suggestionBtn} onPress={onAcceptSuggestion}>
            <Text style={styles.suggestionBtnText}>Ata</Text>
          </TouchableOpacity>
        </View>
      )}
 
      <View style={styles.row}>
        <Text style={styles.label}>📅 Deadline:</Text>
        <Text style={styles.value}>
          {new Date(task.deadline).toLocaleString('tr-TR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })}
        </Text>
      </View>
 
      <View style={styles.row}>
        <Text style={styles.label}>🎯 Öncelik:</Text>
        <Text style={[styles.value, { color: getPriorityColor(task.priority) }]}>
          {priorityLabel(task.priority)}
        </Text>
      </View>
 
      {task.subtasks && task.subtasks.length > 0 && (
        <View style={styles.subtasks}>
          <Text style={styles.label}>📋 Alt Görevler:</Text>
          {task.subtasks.map((s, i) => (
            <Text key={i} style={styles.subtaskItem}>• {s.title}</Text>
          ))}
        </View>
      )}
 
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.btn, { backgroundColor: colors.danger }]} onPress={onReject}>
          <Text style={styles.btnText}>✕ Vazgeç</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, { backgroundColor: colors.success }]} onPress={onApprove}>
          <Text style={styles.btnText}>✓ Görevi Gönder</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
 
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceElevated, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: colors.primary + '66', gap: 10, marginTop: 8,
  },
  warningBanner: { backgroundColor: colors.warning + '33', borderRadius: 8, padding: 8 },
  warningText: { color: colors.warning, fontSize: 13, fontWeight: '600' },
  title: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  description: { color: colors.textSecondary, fontSize: 13 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  label: { color: colors.textSecondary, fontSize: 13 },
  value: { flexShrink: 1, color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
  suggestionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 8, padding: 10, borderRadius: 8, backgroundColor: colors.primary + '22',
  },
  suggestionText: { flex: 1, color: colors.textPrimary, fontSize: 13 },
  suggestionBtn: {
    paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8, backgroundColor: colors.primary,
  },
  suggestionBtnText: { color: colors.textPrimary, fontSize: 13, fontWeight: '700' },
  subtasks: { gap: 4 },
  subtaskItem: { color: colors.textSecondary, fontSize: 12, marginLeft: 8 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  btn: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center' },
  btnText: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
});
 
export default TaskPreviewCard;
