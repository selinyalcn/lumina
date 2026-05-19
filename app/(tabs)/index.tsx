import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>⚡ LUMINA</Text>
      <Text style={styles.sub}>Uygulama çalışıyor!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: '800',
  },
  sub: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});