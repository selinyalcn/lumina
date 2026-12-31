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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, getPriorityColor } from '@/constants/colors';
import { KANBAN_COLUMNS } from '@/constants/config';
import { Task } from '@/types/Task';
import { useTaskStore } from '@/store/taskStore';
import TaskEditForm from '@/components/task/TaskEditForm';
import AiSubtaskForm from '@/components/task/AiSubtaskForm';
import TeamPicker from '@/components/chat/TeamPicker';
import { auth } from '@/services/firebase/firebaseConfig';
import { updateTask } from '@/services/firebase/tasksService';
import { getAllUsers, UserProfile } from '@/services/firebase/usersService';
import { getTaskPermissions, initialAcceptance, isUnregisteredAssignee } from '@/utils/taskPermissions';
import { applySubtasks, hasOpenSubtasks } from '@/utils/taskUtils';
 
export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { tasks, moveTask, removeTask } = useTaskStore();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [members, setMembers] = useState<UserProfile[]>([]);
  const uid = auth.currentUser?.uid ?? '';
 
  useEffect(() => {
    const found = tasks.find((t) => t.id === id);
    if (found) setTask(found);
  }, [id, tasks]);
 
  // Görev reddedildiyse veya kişinin hesabı yoksa yeniden atamak için ekip listesi gerekir
  const isRejected = task?.acceptance === 'rejected';
  const isUnregistered = isUnregisteredAssignee(task?.assigneeId);
  const needsReassign = isRejected || isUnregistered;
  useEffect(() => {
    if (needsReassign) {
      getAllUsers().then((users) => setMembers(users.filter((u) => u.displayName)));
    }
  }, [needsReassign]);
 
  // ─── Kaydet (hata olursa ekranda göster) ─────────────────
  const save = async (updates: Partial<Task>): Promise<boolean> => {
    if (!task) return false;
    try {
      setError(null);
      await updateTask(task.id, updates);
      return true;
    } catch {
      setError('Değişiklik kaydedilemedi. Tekrar dene.');
      return false;
    }
  };
 
  // ─── Başka Birine Ata ────────────────────────────────────
  const reassign = (member: UserProfile) =>
    save({
      assigneeId: member.uid,
      assigneeDisplayName: `@${member.displayName}`,
      acceptance: initialAcceptance(member.uid, uid),
    });
 
  // ─── Alt Görev Tamamla/Geri Al ───────────────────────────
  const toggleSubtask = async (subtaskId: string) => {
    if (!task) return;
 
    const updatedSubtasks = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, isCompleted: !s.isCompleted } : s
    );
 
    // Biten alt görev görevi "Yapılıyor"a, hepsi bitince "Bitti"ye taşır
    await save(applySubtasks(task, updatedSubtasks));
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
 
  const { canRespond, canWork, canManage, canDelete } = getTaskPermissions(task, uid);
  const hasOpen = hasOpenSubtasks(task);
  const isOverdue = task.status !== 'done' && new Date(task.deadline) < new Date();
 
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
 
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
 
      {error && <Text style={styles.errorText}>{error}</Text>}
 
      {/* ─── Düzenle (biten görev değiştirilemez) ────── */}
      {canManage && task.status !== 'done' && (
        isEditing ? (
          <TaskEditForm task={task} onSave={save} onClose={() => setIsEditing(false)} />
        ) : (
          <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)}>
            <Text style={styles.editText}>✏️ Düzenle</Text>
          </TouchableOpacity>
        )
      )}
      {task.acceptance === undefined && (
        <Text style={styles.note}>Bu görev eski sürümde oluşturuldu, yalnızca silinebilir.</Text>
      )}
 
      {/* ─── Atanan Kişinin Yanıtı ───────────────────── */}
      {canRespond && (
        <View style={styles.responseCard}>
          <Text style={styles.responseText}>
            🔔 {task.createdByName || 'Bir ekip üyesi'} bu görevi sana atadı. Kabul ediyor musun?
          </Text>
          <View style={styles.statusRow}>
            <TouchableOpacity
              style={[styles.responseBtn, { backgroundColor: colors.danger }]}
              onPress={() => save({ acceptance: 'rejected' })}
            >
              <Text style={styles.responseBtnText}>✕ Reddet</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.responseBtn, { backgroundColor: colors.success }]}
              onPress={() => save({ acceptance: 'accepted' })}
            >
              <Text style={styles.responseBtnText}>✓ Kabul Et</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      {task.acceptance === 'pending' && !canRespond && (
        <Text style={styles.note}>
          ⏳ {task.assigneeDisplayName} henüz kabul etmedi. Kabul butonu yalnızca onun hesabında görünür
          {auth.currentUser?.displayName ? ` (şu an ${auth.currentUser.displayName} hesabındasın).` : '.'}
        </Text>
      )}
      {isRejected && (
        <Text style={[styles.note, { color: colors.danger }]}>
          ✕ {task.assigneeDisplayName} bu görevi reddetti.
        </Text>
      )}
      {isUnregistered && (
        <Text style={[styles.note, { color: colors.warning }]}>
          ⚠️ {task.assigneeDisplayName} ekipte kayıtlı değil, kabul isteği gitmedi.
        </Text>
      )}
      {needsReassign && canManage && (
        <TeamPicker
          title="👥 Kayıtlı birine ata"
          members={members.filter((m) => m.uid !== task.assigneeId)}
          onSelect={reassign}
        />
      )}
      {!canWork && !isUnregistered && task.acceptance === 'accepted' && (
        <Text style={styles.note}>🔒 Bu görevi yalnızca {task.assigneeDisplayName} güncelleyebilir.</Text>
      )}
 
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
            {new Date(task.deadline).toLocaleString('tr-TR', {
              day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
            })}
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
          {canWork && KANBAN_COLUMNS.map((col) => (
            <TouchableOpacity
              key={col.id}
              style={[
                styles.statusBtn,
                task.status === col.id && styles.statusBtnActive,
                col.id === 'done' && hasOpen && styles.statusBtnDisabled,
              ]}
              onPress={() => moveTask(task.id, col.id)}
              disabled={task.status === col.id || (col.id === 'done' && hasOpen)}
            >
              <Text style={[styles.statusBtnText, task.status === col.id && styles.statusBtnTextActive]}>
                {col.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {canWork && hasOpen && (
          <Text style={styles.hint}>Tüm alt görevler tamamlanınca görev "Bitti" olur.</Text>
        )}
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
              disabled={!canWork}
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
 
      {/* ─── AI ile Alt Görev Ekle ───────────────────── */}
      {(canWork || canManage) && <AiSubtaskForm task={task} />}
 
      {/* ─── Sil Butonu ──────────────────────────────── */}
      {canDelete && (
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
      )}
 
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
 
const styles = StyleSheet.create({
  errorText: { color: colors.danger, fontSize: 13 },
  editBtn: {
    alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10,
    borderWidth: 1, borderColor: colors.primary,
  },
  editText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  note: { color: colors.textSecondary, fontSize: 13 },
  hint: { color: colors.textSecondary, fontSize: 12 },
  responseCard: {
    padding: 16, borderRadius: 16, borderWidth: 1,
    borderColor: colors.warning, backgroundColor: colors.warning + '22',
  },
  responseText: { color: colors.textPrimary, fontSize: 14, lineHeight: 20 },
  responseBtn: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center' },
  responseBtnText: { color: colors.textPrimary, fontWeight: '700' },
  statusBtnDisabled: { opacity: 0.4 },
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