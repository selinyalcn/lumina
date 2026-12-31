// src/components/kanban/KanbanBoard.tsx
// LUMINA — Ana Kanban Board

import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Task } from '@/types/Task';
import { useTaskStore } from '@/store/taskStore';
import { colors } from '@/constants/colors';
import { KANBAN_COLUMNS } from '@/constants/config';
import { auth } from '@/services/firebase/firebaseConfig';
import { useProjectStore } from '@/store/projectStore';
import ProjectPicker from '@/components/project/ProjectPicker';
import KanbanColumn from './KanbanColumn';
import PendingInvites from './PendingInvites';

const KanbanBoard: React.FC = () => {
  const router = useRouter();
  const { tasks: allTasks, loading, error } = useTaskStore();
  const selectedProjectId = useProjectStore((state) => state.selectedId);

  const tasks = allTasks.filter((task) => task.projectId === selectedProjectId);
  const invites = allTasks.filter(
    (task) => task.assigneeId === auth.currentUser?.uid && task.acceptance === 'pending'
  );

  // Ana görevi süren ama kendisi biten alt görevler "Bitti" kolonunda görünür
  const completedSubtasks = tasks
    .filter((task) => task.status !== 'done')
    .flatMap((task) =>
      task.subtasks
        .filter((s) => s.isCompleted)
        .map((s) => ({ id: s.id, title: s.title, taskId: task.id, taskTitle: task.title }))
    );

  const getColumnTasks = (status: string): Task[] =>
    tasks.filter((task) => task.status === status);

  if (loading && allTasks.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Görevler yükleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.boardTitle}>📋 Kanban Board</Text>
        <Text style={styles.taskCount}>{tasks.length} görev</Text>
        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => router.push('/(tabs)/chat')}
        >
          <Text style={styles.chatButtonText}>🤖 AI Komut</Text>
        </TouchableOpacity>
      </View>
      <PendingInvites tasks={invites} />
      <ProjectPicker canEdit />
      {error && <Text style={styles.errorText}>{error}</Text>}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.board}
      >
        {KANBAN_COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            title={col.title}
            status={col.id}
            tasks={getColumnTasks(col.id)}
            completedSubtasks={col.id === 'done' ? completedSubtasks : undefined}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  errorText: { color: colors.danger, fontSize: 13, padding: 12 },
  loadingText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 12,
  },
  boardTitle: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  taskCount: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  chatButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chatButtonText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  board: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
});

export default KanbanBoard;