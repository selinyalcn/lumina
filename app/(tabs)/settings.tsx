// app/(tabs)/settings.tsx
// LUMINA — Ayarlar Ekranı (yakında)
 
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';
 
export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>⚙️ Ayarlar</Text>
      <Text style={styles.sub}>Yakında burada olacak...</Text>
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
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '700',
  },
  sub: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});
 