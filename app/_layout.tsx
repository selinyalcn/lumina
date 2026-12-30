// app/_layout.tsx
// LUMINA — Root Layout (Auth Kontrolü)
 
import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/services/firebase/firebaseConfig';
import { colors } from '@/constants/colors';
import { PROJECT_ID } from '@/constants/config';
import { useTaskStore } from '@/store/taskStore';
 
export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();
 
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);
 
  useEffect(() => {
    if (loading) return;
 
    const inAuthGroup = segments[0] === '(auth)';
 
    if (!user && !inAuthGroup) {
      // Giriş yapılmamış → Login'e yönlendir
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // Giriş yapılmış → Ana sayfaya yönlendir
      router.replace('/(tabs)');
    }
  }, [user, loading, segments]);
 
  // Görevleri tek yerden dinle: pano, detay ve çakışma kontrolü aynı veriyi kullanır
  const uid = user?.uid;
  useEffect(() => {
    if (!uid) return;
    return useTaskStore.getState().subscribeToProject(PROJECT_ID);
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