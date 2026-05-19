// src/components/stats/EfficiencyGauge.tsx
// LUMINA — Verimlilik Göstergesi Bileşeni
 
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';
 
interface EfficiencyGaugeProps {
  score: number;
  label: string;
}
 
const EfficiencyGauge: React.FC<EfficiencyGaugeProps> = ({ score, label }) => {
  const gaugeColor =
    score >= 75 ? colors.success
    : score >= 50 ? colors.warning
    : colors.danger;
 
  return (
    <View style={styles.container}>
      <Text style={styles.scoreLabel}>Verimlilik Skoru</Text>
      <Text style={[styles.score, { color: gaugeColor }]}>{score}%</Text>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.barBg}>
        <View
          style={[
            styles.barFill,
            { width: `${score}%`, backgroundColor: gaugeColor },
          ]}
        />
      </View>
    </View>
  );
};
 
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scoreLabel: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  score: {
    fontSize: 56,
    fontWeight: '800',
  },
  label: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  barBg: {
    width: '100%',
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 8,
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
});
 
export default EfficiencyGauge;