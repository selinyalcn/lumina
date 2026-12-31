// src/components/chat/TeamPicker.tsx
// LUMINA — Ekip Listesi (dokunulan üyeyi bildirir)
 
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '@/constants/colors';
import { UserProfile } from '@/services/firebase/usersService';
import { TeamRole } from '@/types/Task';
 
const ROLE_NAMES: Record<TeamRole, string> = {
  manager: '👑 Yönetici',
  dev: '💻 Geliştirici',
  design: '🎨 Tasarımcı',
  qa: '🧪 Test Uzmanı',
};
 
interface TeamPickerProps {
  members: UserProfile[];
  onSelect: (member: UserProfile) => void;
  title?: string;
}
 
const TeamPicker: React.FC<TeamPickerProps> = ({
  members,
  onSelect,
  title = '👥 Ekip — atamak için dokun',
}) => {
  if (members.length === 0) return null;
 
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
      >
        {members.map((member) => (
          <TouchableOpacity
            key={member.uid}
            style={styles.chip}
            onPress={() => onSelect(member)}
          >
            <Text style={styles.name}>{member.displayName}</Text>
            <Text style={styles.role}>{ROLE_NAMES[member.role] ?? ROLE_NAMES.dev}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};
 
const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
    gap: 6,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  title: { color: colors.textSecondary, fontSize: 11, paddingHorizontal: 12 },
  list: { gap: 8, paddingHorizontal: 12 },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  name: { color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
  role: { color: colors.textSecondary, fontSize: 11 },
});
 
export default TeamPicker;
