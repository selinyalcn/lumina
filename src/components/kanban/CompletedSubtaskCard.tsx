// src/components/kanban/CompletedSubtaskCard.tsx
// LUMINA — Ana görevi süren, kendisi tamamlanmış alt görev
 
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/colors';
 
interface CompletedSubtaskCardProps {
  taskId: string;
  taskTitle: string;
  title: string;
}
 
const CompletedSubtaskCard: React.FC<CompletedSubtaskCardProps> = ({ taskId, taskTitle, title }) => {
  const router = useRouter();
  return (
    <Pressable style={styles.card} onPress={() => router.push(`/task/${taskId}`)}>
      <Text style={styles.title}>✓ {title}</Text>
      <Text style={styles.parent} numberOfLines={1}>{taskTitle}</Text>
    </Pressable>
  );
};
 
const styles = StyleSheet.create({
  card: {
    padding: 10, marginBottom: 8, gap: 2, borderRadius: 10,
    borderLeftWidth: 3, borderLeftColor: colors.success, backgroundColor: colors.surface,
  },
  title: { color: colors.textPrimary, fontSize: 13 },
  parent: { color: colors.textSecondary, fontSize: 11 },
});
 
export default CompletedSubtaskCard;
