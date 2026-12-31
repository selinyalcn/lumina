// app/(tabs)/stats.tsx
// LUMINA — Analiz & Rapor Ekranı
 
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { colors } from '@/constants/colors';
import { useTaskStore } from '@/store/taskStore';
import WeeklyBarChart from '@/components/stats/WeeklyBarChart';
import { auth } from '@/services/firebase/firebaseConfig';
import { getMyTasks } from '@/utils/taskPermissions';
import { calculateEfficiency } from '@/algorithms/efficiencyCalculator';
 
export default function StatsScreen() {
  const allTasks = useTaskStore((state) => state.tasks);
  const tasks = getMyTasks(allTasks, auth.currentUser?.uid ?? '');
 
  const efficiency = calculateEfficiency(tasks);
 
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
 
      {/* ─── Verimlilik Skoru ─────────────────────────── */}
      <View style={styles.scoreCard}>
        <Text style={styles.scoreLabel}>Verimlilik Skorum</Text>
        <Text style={styles.scoreValue}>{efficiency.score}%</Text>
        <Text style={styles.scoreSubLabel}>{efficiency.label}</Text>
        <Text style={styles.scoreLabel}>Yalnızca sana atanan ve kabul ettiğin görevler</Text>
 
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
      <WeeklyBarChart data={efficiency.weeklyData} />
 
      {/* ─── Toplam Görev ─────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Genel Bakış</Text>
        <View style={styles.overviewCard}>
          <View style={styles.overviewRow}>
            <Text style={styles.overviewLabel}>Toplam Görevim</Text>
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
  // ─── Açıklama ────────────────────────────────────────────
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