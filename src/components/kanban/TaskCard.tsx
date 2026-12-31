// src/components/kanban/TaskCard.tsx
// LUMINA — Kanban Görev Kartı
 
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Task } from '../../types/Task';
import { colors, getPriorityColor } from '../../constants/colors';
 
interface TaskCardProps {
  task: Task;
}
 
const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  const router = useRouter();
 
  // Tamamlanan alt görev sayısı
  const completedSubtasks = task.subtasks.filter((s) => s.isCompleted).length;
  const totalSubtasks = task.subtasks.length;
 
  // Deadline geçmiş mi?
  const isOverdue =
    task.status !== 'done' && new Date(task.deadline) < new Date();
 
  // Deadline formatla
  const formatDeadline = (date: Date) => {
    const d = new Date(date);
    return `${d.getDate()} ${d.toLocaleString('tr-TR', { month: 'short' })}`;
  };
 
  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/task/${task.id}`)}
    >
      {/* Öncelik Şeridi */}
      <View
        style={[
          styles.priorityBar,
          { backgroundColor: getPriorityColor(task.priority) },
        ]}
      />
 
      <View style={styles.content}>
        {/* Başlık */}
        <Text style={styles.title} numberOfLines={2}>
          {task.title}
        </Text>
 
        {/* Atanan kişinin yanıtı */}
        {task.acceptance === 'pending' && (
          <Text style={[styles.acceptance, { color: colors.warning }]}>⏳ Kabul bekleniyor</Text>
        )}
        {task.acceptance === 'rejected' && (
          <Text style={[styles.acceptance, { color: colors.danger }]}>✕ Reddedildi</Text>
        )}
 
        {/* İlerleme Barı */}
        {totalSubtasks > 0 && (
          <View style={styles.progressSection}>
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${task.progress}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>{task.progress}%</Text>
          </View>
        )}
 
        {/* Alt Bilgi */}
        <View style={styles.footer}>
          {/* Atanan Kişi */}
          <View style={styles.assignee}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {task.assigneeDisplayName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={styles.assigneeName} numberOfLines={1}>
              {task.assigneeDisplayName}
            </Text>
          </View>
 
          {/* Deadline */}
          <View
            style={[
              styles.deadlineBadge,
              { backgroundColor: isOverdue ? colors.danger + '33' : colors.surface },
            ]}
          >
            <Text
              style={[
                styles.deadlineText,
                { color: isOverdue ? colors.danger : colors.textSecondary },
              ]}
            >
              📅 {formatDeadline(task.deadline)}
            </Text>
          </View>
        </View>
 
        {/* Alt Görev Sayısı */}
        {totalSubtasks > 0 && (
          <Text style={styles.subtaskCount}>
            ✅ {completedSubtasks}/{totalSubtasks} alt görev
          </Text>
        )}
      </View>
    </Pressable>
  );
};
 
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  priorityBar: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: 12,
    gap: 8,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  acceptance: { fontSize: 11, fontWeight: '700' },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBg: {
    flex: 1,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  progressText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    minWidth: 30,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  assignee: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  avatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.textPrimary,
    fontSize: 10,
    fontWeight: '700',
  },
  assigneeName: {
    color: colors.textSecondary,
    fontSize: 11,
    flex: 1,
  },
  deadlineBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  deadlineText: {
    fontSize: 11,
    fontWeight: '500',
  },
  subtaskCount: {
    color: colors.textMuted,
    fontSize: 11,
  },
});
 
export default TaskCard;