// app/(tabs)/stats.tsx
// LUMINA — Analiz & Rapor Ekranı
 
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { colors } from '@/constants/colors';
import { useTaskStore } from '@/store/taskStore';
import { calculateEfficiency } from '@/algorithms/efficiencyCalculator';
 
const PROJECT_ID = 'lumina-demo-project';
 
export default function StatsScreen() {
  const { tasks, subscribeToProject } = useTaskStore();
 
  useEffect(() => {
    const unsubscribe = subscribeToProject(PROJECT_ID);
    return () => unsubscribe();
  }, []);
 
  const efficiency = calculateEfficiency(tasks);
  const maxBar = Math.max(...efficiency.weeklyData.map((d) => d.completed + d.inProgress + d.overdue), 1);
 
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
 
      {/* ─── Verimlilik Skoru ─────────────────────────── */}
      <View style={styles.scoreCard}>
        <Text style={styles.scoreLabel}>Verimlilik Skoru</Text>
        <Text style={styles.scoreValue}>{efficiency.score}%</Text>
        <Text style={styles.scoreSubLabel}>{efficiency.label}</Text>
 
        {/* Skor Barı */}
        <View style={styles.scoreBg}>
          <View
            style={[
              styles.scoreFill,
              {
                width: `${efficiency.score}%`,
                backgroundColor:
                  efficiency.score >= 75
                    ? colors.success
                    : efficiency.score >= 50
                    ? colors.warning
                    : colors.danger,
              },
            ]}
          />
        </View>
      </View>
 
      {/* ─── Görev Özeti ──────────────────────────────── */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderColor: colors.success }]}>
          <Text style={[styles.summaryNumber, { color: colors.success }]}>
            {efficiency.completed}
          </Text>
          <Text style={styles.summaryLabel}>Tamamlanan</Text>
        </View>
 
        <View style={[styles.summaryCard, { borderColor: colors.primary }]}>
          <Text style={[styles.summaryNumber, { color: colors.primary }]}>
            {efficiency.inProgress}
          </Text>
          <Text style={styles.summaryLabel}>Devam Eden</Text>
        </View>
 
        <View style={[styles.summaryCard, { borderColor: colors.danger }]}>
          <Text style={[styles.summaryNumber, { color: colors.danger }]}>
            {efficiency.overdue}
          </Text>
          <Text style={styles.summaryLabel}>Geciken</Text>
        </View>
      </View>
 
      {/* ─── Haftalık Rapor ───────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Haftalık Rapor</Text>
 
        <View style={styles.chart}>
          {efficiency.weeklyData.map((day, index) => {
            const total = day.completed + day.inProgress + day.overdue;
            const barHeight = maxBar > 0 ? (total / maxBar) * 120 : 0;
 
            return (
              <View key={index} style={styles.barColumn}>
                {/* Bar */}
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: barHeight,
                        backgroundColor:
                          day.overdue > 0
                            ? colors.danger
                            : day.completed > 0
                            ? colors.success
                            : colors.primary,
                      },
                    ]}
                  />
                </View>
                {/* Gün etiketi */}
                <Text style={styles.dayLabel}>{day.day}</Text>
                {/* Sayı */}
                {total > 0 && (
                  <Text style={styles.dayCount}>{total}</Text>
                )}
              </View>
            );
          })}
        </View>
 
        {/* Açıklama */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
            <Text style={styles.legendText}>Tamamlanan</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
            <Text style={styles.legendText}>Devam Eden</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
            <Text style={styles.legendText}>Geciken</Text>
          </View>
        </View>
      </View>
 
      {/* ─── Toplam Görev ─────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Genel Bakış</Text>
        <View style={styles.overviewCard}>
          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Toplam Görev</Text>
            <Text style={styles.overviewValue}>{tasks.length}</Text>
          </View>
          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Tamamlanma Oranı</Text>
            <Text style={styles.overviewValue}>
              {tasks.length > 0
                ? Math.round((efficiency.completed / tasks.length) * 100)
                : 0}%
            </Text>
          </View>
          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Gecikme Oranı</Text>
            <Text style={[styles.overviewValue, { color: efficiency.overdue > 0 ? colors.danger : colors.success }]}>
              {tasks.length > 0
                ? Math.round((efficiency.overdue / tasks.length) * 100)
                : 0}%
            </Text>
          </View>
        </View>
      </View>
 
    </ScrollView>
  );
}
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  // ─── Skor Kartı ──────────────────────────────────────────
  scoreCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scoreLabel: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  scoreValue: {
    color: colors.primary,
    fontSize: 56,
    fontWeight: '800',
  },
  scoreSubLabel: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  scoreBg: {
    width: '100%',
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 8,
  },
  scoreFill: {
    height: '100%',
    borderRadius: 4,
  },
  // ─── Özet Kartları ───────────────────────────────────────
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    gap: 4,
  },
  summaryNumber: {
    fontSize: 28,
    fontWeight: '800',
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    textAlign: 'center',
  },
  // ─── Bölüm ───────────────────────────────────────────────
  section: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  // ─── Grafik ──────────────────────────────────────────────
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 150,
    paddingTop: 16,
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
  dayCount: {
    color: colors.textMuted,
    fontSize: 10,
  },
  // ─── Açıklama ────────────────────────────────────────────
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
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  // ─── Genel Bakış ─────────────────────────────────────────
  overviewCard: {
    gap: 12,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  overviewLabel: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  overviewValue: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
});