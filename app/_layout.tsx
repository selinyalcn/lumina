// app/_layout.tsx
// LUMINA — Root Layout (Auth Kontrolü)
 
import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/services/firebase/firebaseConfig';
import { colors } from '@/constants/colors';
import { useProjectStore } from '@/store/projectStore';
import { useRegistrationStore } from '@/store/registrationStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTaskStore } from '@/store/taskStore';
 
export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();
  const isRegistering = useRegistrationStore((state) => state.isRegistering);
 
  // Kayıtlı ayarları telefondan oku
  useEffect(() => {
    useSettingsStore.getState().loadSettings();
    useProjectStore.getState().loadSelected();
  }, []);
 
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);
 
  useEffect(() => {
    if (loading || isRegistering) return;
 
    const inAuthGroup = segments[0] === '(auth)';
 
    if (!user && !inAuthGroup) {
      // Giriş yapılmamış → Login'e yönlendir
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // Giriş yapılmış → Ana sayfaya yönlendir
      router.replace('/(tabs)');
    }
  }, [user, loading, segments, isRegistering]);
 
  // Görevleri tek yerden dinle: pano, detay ve çakışma kontrolü aynı veriyi kullanır
  const uid = user?.uid;
  useEffect(() => {
    if (!uid) return;
    const stopTasks = useTaskStore.getState().subscribe();
    const stopProjects = useProjectStore.getState().subscribe();
    return () => {
      stopTasks();
      stopProjects();
    };
  }, [uid]);
 
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
          headerShown: false,
        }}
      >
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="task/[id]"
          options={{
            headerShown: true,
            title: 'Görev Detayı',
            headerBackTitle: 'Geri',
          }}
        />
      </Stack>
    </>
  );
}