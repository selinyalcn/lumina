// app/(tabs)/settings.tsx
// LUMINA — Ayarlar Ekranı
 
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Switch, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/services/firebase/firebaseConfig';
import { getUserProfile } from '@/services/firebase/usersService';
import { colors } from '@/constants/colors';
import { APP_CONFIG } from '@/constants/config';
import { getInitials } from '@/utils/formatters';
 
const ROLE_LABELS: Record<string, string> = {
  manager: '👑 Proje Yöneticisi',
  dev: '💻 Geliştirici',
  design: '🎨 Tasarımcı',
  qa: '🧪 Test Uzmanı',
};
 
export default function SettingsScreen() {
  const router = useRouter();
  const [conflictCheck, setConflictCheck] = useState(APP_CONFIG.CONFLICT_CHECK);
  const [autoDelegate, setAutoDelegate] = useState(APP_CONFIG.AI_AUTO_DELEGATE);
  const [notifications, setNotifications] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
 
  // ─── Firebase'den kullanıcı bilgisini çek ────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const profile = await getUserProfile(user.uid);
        setUserProfile(profile || {
          displayName: user.displayName || 'Kullanıcı',
          role: 'dev',
        });
      }
      setLoadingProfile(false);
    });
    return () => unsubscribe();
  }, []);
 
  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/(auth)/login');
    } catch (error) {
      Alert.alert('Hata', 'Çıkış yapılamadı.');
    }
  };
 
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
 
      {/* ─── Profil Kartı ────────────────────────────── */}
      <View style={styles.profileCard}>
        {loadingProfile ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(userProfile?.displayName || 'U')}
              </Text>
            </View>
            <View>
              <Text style={styles.profileName}>{userProfile?.displayName || 'Kullanıcı'}</Text>
              <Text style={styles.profileRole}>
                {ROLE_LABELS[userProfile?.role] || '💻 Geliştirici'}
              </Text>
            </View>
          </>
        )}
      </View>
 
      {/* ─── AI Ayarları ─────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🤖 AI Ayarları</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Çakışma Kontrolü</Text>
            <Text style={styles.settingDesc}>Deadline çakışmalarını otomatik tespit et</Text>
          </View>
          <Switch
            value={conflictCheck}
            onValueChange={setConflictCheck}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.textPrimary}
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Otomatik Delegasyon</Text>
            <Text style={styles.settingDesc}>AI mesajdan kişiyi otomatik ata</Text>
          </View>
          <Switch
            value={autoDelegate}
            onValueChange={setAutoDelegate}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.textPrimary}
          />
        </View>
      </View>
 
      {/* ─── Bildirimler ─────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔔 Bildirimler</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Push Bildirimleri</Text>
            <Text style={styles.settingDesc}>Deadline uyarıları ve görev güncellemeleri</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.textPrimary}
          />
        </View>
      </View>
 
      {/* ─── Hakkında ────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ℹ️ Hakkında</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Uygulama</Text>
          <Text style={styles.infoValue}>{APP_CONFIG.NAME}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Sürüm</Text>
          <Text style={styles.infoValue}>{APP_CONFIG.VERSION}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Geliştirici</Text>
          <Text style={styles.infoValue}>{userProfile?.displayName || 'Kullanıcı'}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>AI Model</Text>
          <Text style={styles.infoValue}>Gemini Flash</Text>
        </View>
      </View>
 
      {/* ─── Çıkış ───────────────────────────────────── */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪 Çıkış Yap</Text>
      </TouchableOpacity>
 
    </ScrollView>
  );
}
 
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  profileCard: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 20,
    flexDirection: 'row', alignItems: 'center', gap: 16,
    borderWidth: 1, borderColor: colors.border,
  },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: colors.textPrimary, fontSize: 24, fontWeight: '700' },
  profileName: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
  profileRole: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  section: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 16,
    gap: 12, borderWidth: 1, borderColor: colors.border,
  },
  sectionTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  settingInfo: { flex: 1, gap: 2 },
  settingLabel: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
  settingDesc: { color: colors.textSecondary, fontSize: 12 },
  divider: { height: 1, backgroundColor: colors.border },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { color: colors.textSecondary, fontSize: 14 },
  infoValue: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
  logoutBtn: { backgroundColor: colors.danger, borderRadius: 12, padding: 16, alignItems: 'center' },
  logoutText: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
});