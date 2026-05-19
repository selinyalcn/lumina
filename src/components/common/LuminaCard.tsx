// src/components/common/LuminaCard.tsx
// LUMINA — Ortak Kart Bileşeni
 
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '@/constants/colors';
 
interface LuminaCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
}
 
const LuminaCard: React.FC<LuminaCardProps> = ({
  children,
  style,
  elevated = false,
}) => {
  return (
    <View
      style={[
        styles.card,
        elevated && styles.elevated,
        style,
      ]}
    >
      {children}
    </View>
  );
};
 
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  elevated: {
    backgroundColor: colors.surfaceElevated,
  },
});
 
export default LuminaCard;