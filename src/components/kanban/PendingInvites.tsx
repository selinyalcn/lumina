// src/components/kanban/PendingInvites.tsx
// LUMINA — Kullanıcının Kabulünü Bekleyen Görevler (tüm projeler)
 
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/colors';
import { Task } from '@/types/Task';
 
const PendingInvites: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
  const router = useRouter();
  if (tasks.length === 0) return null;
 
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔔 Kabulünü bekleyen {tasks.length} görev</Text>
      {tasks.slice(0, 3).map((task) => (
        <Pressable key={task.id} style={styles.row} onPress={() => router.push(`/task/${task.id}`)}>
          <Text style={styles.name} numberOfLines={1}>{task.title}</Text>
          <Text style={styles.link}>İncele ›</Text>
        </Pressable>
      ))}
    </View>
  );
};
 
const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16, marginBottom: 12, padding: 12, gap: 8, borderRadius: 12,
    borderWidth: 1, borderColor: colors.warning, backgroundColor: colors.warning + '22',
  },
  title: { color: colors.warning, fontSize: 13, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 4 },
  name: { flex: 1, color: colors.textPrimary, fontSize: 13 },
  link: { color: colors.warning, fontSize: 13, fontWeight: '600' },
});
 
export default PendingInvites;
