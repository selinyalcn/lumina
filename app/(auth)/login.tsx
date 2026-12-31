// app/(auth)/login.tsx
// LUMINA — Giriş Ekranı
 
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/services/firebase/firebaseConfig';
import { colors } from '@/constants/colors';
 
export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
 
  const handleLogin = async () => {
    if (!email || !password) {
      setError('Email ve şifre gerekli!');
      return;
    }
 
    try {
      setLoading(true);
      setError(null);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace('/(tabs)');
    } catch (err: any) {
      setError('Giriş başarısız. Email veya şifre hatalı.');
    } finally {
      setLoading(false);
    }
  };
 
  // ─── Şifremi Unuttum ─────────────────────────────────────
  const handleResetPassword = async () => {
    setInfo(null);
    if (!email.trim()) {
      setError('Önce email adresini yaz, sonra "Şifremi unuttum"a dokun.');
      return;
    }
 
    try {
      setLoading(true);
      setError(null);
      await sendPasswordResetEmail(auth, email.trim());
      // Adresin kayıtlı olup olmadığı bilerek söylenmez
      setInfo('Bu adres kayıtlıysa sıfırlama bağlantısı gönderildi. Spam klasörüne de bak.');
    } catch (err: any) {
      setError('Bağlantı gönderilemedi. Email adresini kontrol et.');
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
 
        {/* Logo */}
        <View style={styles.logoSection}>
          <Text style={styles.logo}>⚡</Text>
          <Text style={styles.appName}>LUMINA</Text>
          <Text style={styles.tagline}>Otonom Karar Destek Sistemi</Text>
        </View>
 
        {/* Form */}
        <View style={styles.form}>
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
            placeholder="Şifre"
            placeholderTextColor={colors.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
 
          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}
          {info && <Text style={styles.infoText}>{info}</Text>}
 
          <TouchableOpacity
            style={styles.loginBtn}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={colors.textPrimary} />
              : <Text style={styles.loginText}>Giriş Yap</Text>
            }
          </TouchableOpacity>
 
          <TouchableOpacity onPress={handleResetPassword} disabled={loading}>
            <Text style={styles.registerLink}>Şifremi unuttum</Text>
          </TouchableOpacity>
 
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.registerLink}>
              Hesabın yok mu? <Text style={styles.registerLinkBold}>Kayıt Ol</Text>
            </Text>
          </TouchableOpacity>
        </View>
 
      </View>
    </KeyboardAvoidingView>
  );
}
 
const styles = StyleSheet.create({
  infoText: { color: colors.success, fontSize: 13, textAlign: 'center' },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 40,
  },
  logoSection: {
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    fontSize: 56,
  },
  appName: {
    color: colors.primary,
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 4,
  },
  tagline: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  form: {
    gap: 16,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    color: colors.textPrimary,
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    textAlign: 'center',
  },
  loginBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  loginText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  registerLink: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  registerLinkBold: {
    color: colors.primary,
    fontWeight: '700',
  },
});