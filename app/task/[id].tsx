// app/task/[id].tsx
// LUMINA — Görev Detay Ekranı
 
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, getPriorityColor } from '@/constants/colors';
import { KANBAN_COLUMNS } from '@/constants/config';
import { Task } from '@/types/Task';
import { useTaskStore } from '@/store/taskStore';
import { updateTask } from '@/services/firebase/tasksService';
 
export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { tasks, moveTask, removeTask } = useTaskStore();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);
 
  useEffect(() => {
    const found = tasks.find((t) => t.id === id);
    if (found) setTask(found);
  }, [id, tasks]);
 
  // ─── Alt Görev Tamamla/Geri Al ───────────────────────────
  const toggleSubtask = async (subtaskId: string) => {
    if (!task) return;
 
    const updatedSubtasks = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, isCompleted: !s.isCompleted } : s
    );
 
    const completedCount = updatedSubtasks.filter((s) => s.isCompleted).length;
    const progress = Math.round((completedCount / updatedSubtasks.length) * 100);
 
    await updateTask(task.id, { subtasks: updatedSubtasks, progress });
  };
 
  // ─── Görev Sil ───────────────────────────────────────────
  const handleDelete = async () => {
    if (!task) return;
    setLoading(true);
    await removeTask(task.id);
    router.back();
  };
 
  if (!task) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
 
  const isOverdue = task.status !== 'done' && new Date(task.deadline) < new Date();
 
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
 
      {/* ─── Başlık & Öncelik ────────────────────────── */}
      <View style={styles.header}>
        <View
          style={[
            styles.priorityBadge,
            { backgroundColor: getPriorityColor(task.priority) + '33' },
          ]}
        >
          <Text style={[styles.priorityText, { color: getPriorityColor(task.priority) }]}>
            {task.priority === 'high' ? '🔴 Yüksek'
              : task.priority === 'medium' ? '🟡 Orta' : '🟢 Düşük'}
          </Text>
        </View>
        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.description}>{task.description}</Text>
      </View>
 
      {/* ─── İlerleme ────────────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardRow}>
          <Text style={styles.cardLabel}>İlerleme</Text>
          <Text style={[styles.cardValue, { color: colors.primary }]}>{task.progress}%</Text>
        </View>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${task.progress}%` }]} />
        </View>
      </View>
 
      {/* ─── Detaylar ────────────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardRow}>
          <Text style={styles.cardLabel}>👤 Atanan</Text>
          <Text style={styles.cardValue}>{task.assigneeDisplayName}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.cardRow}>
          <Text style={styles.cardLabel}>📅 Deadline</Text>
          <Text style={[styles.cardValue, { color: isOverdue ? colors.danger : colors.textPrimary }]}>
            {new Date(task.deadline).toLocaleDateString('tr-TR')}
            {isOverdue && ' ⚠️ Gecikti!'}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.cardRow}>
          <Text style={styles.cardLabel}>📌 Durum</Text>
          <Text style={styles.cardValue}>
            {task.status === 'todo' ? '📋 Yapılacak'
              : task.status === 'in_progress' ? '⚡ Yapılıyor' : '✅ Bitti'}
          </Text>
        </View>
        {/* Kanban kolonunu değiştir */}
        <View style={styles.statusRow}>
          {KANBAN_COLUMNS.map((col) => (
            <TouchableOpacity
              key={col.id}
              style={[styles.statusBtn, task.status === col.id && styles.statusBtnActive]}
              onPress={() => moveTask(task.id, col.id)}
              disabled={task.status === col.id}
            >
              <Text style={[styles.statusBtnText, task.status === col.id && styles.statusBtnTextActive]}>
                {col.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
 
      {/* ─── Alt Görevler ────────────────────────────── */}
      {task.subtasks.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            📋 Alt Görevler ({task.subtasks.filter((s) => s.isCompleted).length}/{task.subtasks.length})
          </Text>
          {task.subtasks.map((subtask) => (
            <TouchableOpacity
              key={subtask.id}
              style={styles.subtaskRow}
              onPress={() => toggleSubtask(subtask.id)}
            >
              <View style={[
                styles.checkbox,
                subtask.isCompleted && { backgroundColor: colors.success, borderColor: colors.success },
              ]}>
                {subtask.isCompleted && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={[
                styles.subtaskText,
                subtask.isCompleted && styles.subtaskCompleted,
              ]}>
                {subtask.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
 
      {/* ─── Sil Butonu ──────────────────────────────── */}
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={handleDelete}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color={colors.textPrimary} />
          : <Text style={styles.deleteText}>🗑️ Görevi Sil</Text>
        }
      </TouchableOpacity>
 
    </ScrollView>
  );
}
 
const styles = StyleSheet.create({
  statusRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  statusBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  statusBtnActive: { borderColor: colors.primary, backgroundColor: colors.primary + '22' },
  statusBtnText: { color: colors.textSecondary, fontSize: 12 },
  statusBtnTextActive: { color: colors.primary, fontWeight: '700' },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    gap: 10,
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  priorityText: {
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 30,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  cardValue: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  progressBg: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  subtaskText: {
    color: colors.textPrimary,
    fontSize: 14,
    flex: 1,
  },
  subtaskCompleted: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  deleteBtn: {
    backgroundColor: colors.danger,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  deleteText: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
});