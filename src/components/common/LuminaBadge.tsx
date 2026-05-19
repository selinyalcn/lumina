// src/components/common/LuminaBadge.tsx
// LUMINA — Ortak Rozet Bileşeni
 
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';
 
interface LuminaBadgeProps {
  label: string;
  color?: string;
  textColor?: string;
}
 
const LuminaBadge: React.FC<LuminaBadgeProps> = ({
  label,
  color = colors.primary,
  textColor = colors.textPrimary,
}) => {
  return (
    <View style={[styles.badge, { backgroundColor: color + '33' }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
};
 
const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
 
export default LuminaBadge;