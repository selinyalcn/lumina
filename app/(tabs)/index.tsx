import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';
import KanbanBoard from '@/components/kanban/KanbanBoard';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <KanbanBoard />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});