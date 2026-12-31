// app/(auth)/register.tsx
// LUMINA — Kayıt Ekranı
 
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, KeyboardAvoidingView,
  Platform, ActivityIndicator, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, deleteUser, signOut, updateProfile, User } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/services/firebase/firebaseConfig';
import { colors } from '@/constants/colors';
import { COLLECTIONS } from '@/constants/config';
import { isDisplayNameTaken } from '@/services/firebase/usersService';
import { useRegistrationStore } from '@/store/registrationStore';
import { TeamRole } from '@/types/Task';
 
const ROLES: { label: string; value: TeamRole }[] = [
  { label: '👑 Proje Yöneticisi', value: 'manager' },
  { label: '💻 Geliştirici', value: 'dev' },
  { label: '🎨 Tasarımcı', value: 'design' },
  { label: '🧪 Test Uzmanı', value: 'qa' },
];
 
export default function RegisterScreen() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<TeamRole>('dev');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
 
  const handleRegister = async () => {
    const name = displayName.trim();
    if (!name || !email || !password) {
      setError('Tüm alanları doldurun!');
      return;
    }
    if (password.length < 6) {
      setError('Şifre en az 6 karakter olmalı!');
      return;
    }
 
    let createdUser: User | null = null;
    try {
      setLoading(true);
      setError(null);
      useRegistrationStore.setState({ isRegistering: true });
 
      // Firebase Auth ile kayıt
      createdUser = (await createUserWithEmailAndPassword(auth, email.trim(), password)).user;
 
      // Ekip listesi yalnızca oturum açıkken okunabildiği için isim burada kontrol edilir
      if (await isDisplayNameTaken(name)) throw new Error('name-taken');
 
      // Profil güncelle
      await updateProfile(createdUser, { displayName: name });
 
      // Firestore'a kullanıcı kaydı
      await setDoc(doc(db, COLLECTIONS.USERS, createdUser.uid), {
        displayName: name,
        email: email.trim(),
        role: selectedRole,
        efficiencyScore: 0,
        createdAt: new Date(),
      });
 
      // Kayıt sonrası otomatik login'i engelle → signOut yap
      await signOut(auth);
 
      // Login ekranına yönlendir
      router.replace('/(auth)/login');
 
    } catch (err: any) {
      // Yarım kalan hesabı sil, aynı email ile yeniden denenebilsin
      if (createdUser) await deleteUser(createdUser).catch(() => signOut(auth));
 
      if (err.message === 'name-taken') {
        setError(`"${name}" adıyla kayıtlı biri var. Soyadını ekle ya da farklı bir ad yaz.`);
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Bu email zaten kullanımda.');
      } else {
        setError('Kayıt başarısız. Email adresini ve bağlantını kontrol et.');
      }
    } finally {
      useRegistrationStore.setState({ isRegistering: false });
      setLoading(false);
    }
  };
 
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.appName}>⚡ LUMINA</Text>
          <Text style={styles.title}>Hesap Oluştur</Text>
        </View>
 
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Ad Soyad"
            placeholderTextColor={colors.textMuted}
            value={displayName}
            onChangeText={setDisplayName}
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Şifre (en az 6 karakter)"
            placeholderTextColor={colors.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
 
          <Text style={styles.roleLabel}>Rolünü Seç:</Text>
          <View style={styles.roleGrid}>
            {ROLES.map((role) => (
              <TouchableOpacity
                key={role.value}
                style={[styles.roleBtn, selectedRole === role.value && styles.roleBtnActive]}
                onPress={() => setSelectedRole(role.value)}
              >
                <Text style={[styles.roleBtnText, selectedRole === role.value && styles.roleBtnTextActive]}>
                  {role.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
 
          {error && <Text style={styles.errorText}>{error}</Text>}
 
          <TouchableOpacity style={styles.registerBtn} onPress={handleRegister} disabled={loading}>
            {loading
              ? <ActivityIndicator color={colors.textPrimary} />
              : <Text style={styles.registerText}>Kayıt Ol</Text>
            }
          </TouchableOpacity>
 
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.loginLink}>
              Zaten hesabın var mı? <Text style={styles.loginLinkBold}>Giriş Yap</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
 
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 32, paddingBottom: 48 },
  header: { alignItems: 'center', gap: 8, paddingTop: 40 },
  appName: { color: colors.primary, fontSize: 24, fontWeight: '800' },
  title: { color: colors.textPrimary, fontSize: 28, fontWeight: '800' },
  form: { gap: 14 },
  input: {
    backgroundColor: colors.surface, borderRadius: 12,
    padding: 16, color: colors.textPrimary, fontSize: 15,
    borderWidth: 1, borderColor: colors.border,
  },
  roleLabel: { color: colors.textSecondary, fontSize: 14, fontWeight: '600', marginTop: 4 },
  roleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  roleBtn: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  roleBtnActive: { borderColor: colors.primary, backgroundColor: colors.primary + '22' },
  roleBtnText: { color: colors.textSecondary, fontSize: 13 },
  roleBtnTextActive: { color: colors.primary, fontWeight: '700' },
  errorText: { color: colors.danger, fontSize: 13, textAlign: 'center' },
  registerBtn: {
    backgroundColor: colors.primary, borderRadius: 12,
    padding: 16, alignItems: 'center', marginTop: 8,
  },
  registerText: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  loginLink: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  loginLinkBold: { color: colors.primary, fontWeight: '700' },
});