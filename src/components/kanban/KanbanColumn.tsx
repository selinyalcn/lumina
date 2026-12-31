// src/components/kanban/KanbanColumn.tsx
// LUMINA — Kanban Kolonu

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Task, TaskStatus } from '@/types/Task';
import { colors, getStatusColor } from '@/constants/colors';
import CompletedSubtaskCard from './CompletedSubtaskCard';
import TaskCard from './TaskCard';

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  completedSubtasks?: { id: string; title: string; taskId: string; taskTitle: string }[];
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ title, status, tasks, completedSubtasks = [] }) => {
  const total = tasks.length + completedSubtasks.length;
  return (
    <View style={styles.column}>
      <View style={styles.header}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(status) }]} />
        <Text style={styles.title}>{title}</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{total}</Text>
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.taskList}>
        {total === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Görev yok</Text>
          </View>
        ) : (
          <>
            {tasks.map((task) => <TaskCard key={task.id} task={task} />)}
            {completedSubtasks.map((s) => (
              <CompletedSubtaskCard
                key={`${s.taskId}-${s.id}`}
                taskId={s.taskId}
                taskTitle={s.taskTitle}
                title={s.title}
              />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  column: {
    width: 280,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 16,
    padding: 12,
    marginRight: 12,
    maxHeight: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  title: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  countBadge: {
    backgroundColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  taskList: {
    paddingBottom: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
  },
});

export default KanbanColumn;