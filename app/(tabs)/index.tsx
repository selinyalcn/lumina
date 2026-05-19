import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';
import KanbanBoard from '@/components/kanban/KanbanBoard';

const PROJECT_ID = 'lumina-demo-project';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <KanbanBoard projectId={PROJECT_ID} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});