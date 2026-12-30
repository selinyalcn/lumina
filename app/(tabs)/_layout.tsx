// app/(tabs)/_layout.tsx
// LUMINA — Alt Tab Bar
 
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
 
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      {/* Kanban Board */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Board',
          headerTitle: '⚡ LUMINA',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color as string} />
          ),
        }}
      />
 
      {/* AI Chat */}
      <Tabs.Screen
        name="chat"
        options={{
          title: 'AI Komut',
          headerTitle: '🤖 AI Komut Merkezi',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubble-ellipses-outline" size={size} color={color as string} />
          ),
        }}
      />
 
      {/* İstatistik */}
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Analiz',
          headerTitle: '📊 Analiz & Rapor',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart-outline" size={size} color={color as string} />
          ),
        }}
      />
 
      {/* Ayarlar */}
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ayarlar',
          headerTitle: '⚙️ Ayarlar',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
 