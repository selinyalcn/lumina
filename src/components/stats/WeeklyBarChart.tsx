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
    ...data.map((d) => d.todo + d.completed + d.inProgress + d.overdue),
    1
  );
 
  return (
    <View style={styles.container}>
      <Text style={styles.title}>📊 Haftalık Rapor</Text>
      <View style={styles.chart}>
        {data.map((day, index) => {
          const total = day.todo + day.completed + day.inProgress + day.overdue;
          const segments = [
            { key: 'overdue', value: day.overdue, color: colors.danger },
            { key: 'todo', value: day.todo, color: colors.textMuted },
            { key: 'inProgress', value: day.inProgress, color: colors.primary },
            { key: 'completed', value: day.completed, color: colors.success },
          ].filter((segment) => segment.value > 0);
 
          return (
            <View key={index} style={styles.barColumn}>
              <View style={styles.barWrapper}>
                {total === 0 && <View style={styles.emptyBar} />}
                {segments.map((segment) => (
                  <View
                    key={segment.key}
                    style={{
                      height: (segment.value / maxValue) * 120,
                      backgroundColor: segment.color,
                    }}
                  />
                ))}
              </View>
              <Text style={styles.dayLabel}>{day.day}</Text>
              <Text style={styles.count}>{total > 0 ? total : ' '}</Text>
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
          <View style={[styles.dot, { backgroundColor: colors.textMuted }]} />
          <Text style={styles.legendText}>Bekleyen</Text>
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
    height: 156,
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
    borderRadius: 4,
    overflow: 'hidden',
  },
  emptyBar: {
    height: 4,
    borderRadius: 4,
    backgroundColor: colors.border,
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
    flexWrap: 'wrap',
    gap: 12,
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