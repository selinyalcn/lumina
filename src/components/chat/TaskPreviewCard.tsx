// src/components/chat/TaskPreviewCard.tsx
// LUMINA — AI Görev Önizleme Kartı
 
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, getPriorityColor } from '@/constants/colors';
import { CreateTaskInput } from '@/types/Task';
import { ConflictWarning } from '@/types/Task';
import { formatDate } from '@/utils/dateUtils';
import { priorityLabel } from '@/utils/taskUtils';
 
interface TaskPreviewCardProps {
  task: CreateTaskInput;
  conflictWarning?: ConflictWarning | null;
  onApprove: () => void;
  onReject: () => void;
}
 
const TaskPreviewCard: React.FC<TaskPreviewCardProps> = ({
  task,
  conflictWarning,
  onApprove,
  onReject,
}) => {
  return (
    <View style={styles.card}>
      {/* Çakışma Uyarısı */}
      {conflictWarning?.hasConflict && (
        <View style={styles.conflictBanner}>
          <Text style={styles.conflictText}>
            ⚠️ {conflictWarning.message}
          </Text>
        </View>
      )}
 
      {/* Başlık */}
      <Text style={styles.title}>{task.title}</Text>
      <Text style={styles.description}>{task.description}</Text>
 
      {/* Detaylar */}
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.label}>👤 Atanan</Text>
          <Text style={styles.value}>{task.assigneeDisplayName}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>📅 Deadline</Text>
          <Text style={styles.value}>{formatDate(task.deadline)}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>🎯 Öncelik</Text>
          <Text style={[styles.value, { color: getPriorityColor(task.priority) }]}>
            {priorityLabel(task.priority)}
          </Text>
        </View>
      </View>
 
      {/* Alt Görevler */}
      {task.subtasks && task.subtasks.length > 0 && (
        <View style={styles.subtasks}>
          <Text style={styles.subtasksTitle}>📋 Alt Görevler:</Text>
          {task.subtasks.map((s, i) => (
            <Text key={i} style={styles.subtaskItem}>• {s.title}</Text>
          ))}
        </View>
      )}
 
      {/* Butonlar */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.rejectBtn} onPress={onReject}>
          <Text style={styles.rejectText}>✕ Reddet</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.approveBtn} onPress={onApprove}>
          <Text style={styles.approveText}>✓ Onayla</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
 
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.primary + '66',
    gap: 12,
    marginTop: 8,
  },
  conflictBanner: {
    backgroundColor: colors.warning + '33',
    borderRadius: 8,
    padding: 10,
  },
  conflictText: {
    color: colors.warning,
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  description: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  details: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
  },
  value: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  subtasks: {
    gap: 4,
  },
  subtasksTitle: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  subtaskItem: {
    color: colors.textMuted,
    fontSize: 12,
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: colors.danger,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  rejectText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  approveBtn: {
    flex: 1,
    backgroundColor: colors.success,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  approveText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
});
 
export default TaskPreviewCard;