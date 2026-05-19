// src/components/stats/WeeklyBarChart.tsx
// LUMINA — Haftalık Bar Grafik Bileşeni
 
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';
import { DailyWorkload } from '@/algorithms/efficiencyCalculator';
 
interface WeeklyBarChartProps {
  data: DailyWorkload[];
}
 
const WeeklyBarChart: React.FC<WeeklyBarChartProps> = ({ data }) => {
  const maxValue = Math.max(
    ...data.map((d) => d.completed + d.inProgress + d.overdue),
    1
  );
 
  return (
    <View style={styles.container}>
      <Text style={styles.title}>📊 Haftalık Rapor</Text>
      <View style={styles.chart}>
        {data.map((day, index) => {
          const total = day.completed + day.inProgress + day.overdue;
          const barHeight = (total / maxValue) * 120;
          const barColor =
            day.overdue > 0 ? colors.danger
            : day.completed > 0 ? colors.success
            : colors.primary;
 
          return (
            <View key={index} style={styles.barColumn}>
              <View style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    { height: barHeight || 4, backgroundColor: barColor },
                  ]}
                />
              </View>
              <Text style={styles.dayLabel}>{day.day}</Text>
              {total > 0 && <Text style={styles.count}>{total}</Text>}
            </View>
          );
        })}
      </View>
 
      {/* Açıklama */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.success }]} />
          <Text style={styles.legendText}>Tamamlanan</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text style={styles.legendText}>Devam Eden</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.danger }]} />
          <Text style={styles.legendText}>Geciken</Text>
        </View>
      </View>
    </View>
  );
};
 
const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 140,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  barWrapper: {
    height: 120,
    justifyContent: 'flex-end',
    width: '70%',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  dayLabel: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  count: {
    color: colors.textMuted,
    fontSize: 10,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: colors.textSecondary,
    fontSize: 11,
  },
});
 
export default WeeklyBarChart;