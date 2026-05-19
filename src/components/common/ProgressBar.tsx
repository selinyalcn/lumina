// src/components/common/ProgressBar.tsx
// LUMINA — İlerleme Çubuğu Bileşeni
 
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';
 
interface ProgressBarProps {
  progress: number; // 0-100
  showLabel?: boolean;
  color?: string;
  height?: number;
}
 
const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  showLabel = true,
  color = colors.primary,
  height = 6,
}) => {
  const clampedProgress = Math.min(100, Math.max(0, progress));
 
  return (
    <View style={styles.container}>
      <View style={[styles.bg, { height }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clampedProgress}%`,
              backgroundColor: color,
              height,
            },
          ]}
        />
      </View>
      {showLabel && (
        <Text style={[styles.label, { color }]}>{clampedProgress}%</Text>
      )}
    </View>
  );
};
 
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bg: {
    flex: 1,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    minWidth: 32,
    textAlign: 'right',
  },
});
 
export default ProgressBar;