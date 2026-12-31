// src/components/project/ProjectPicker.tsx
// LUMINA — Proje Seçme ve Oluşturma
 
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors } from '@/constants/colors';
import { auth } from '@/services/firebase/firebaseConfig';
import { useProjectStore } from '@/store/projectStore';
import { useTaskStore } from '@/store/taskStore';
 
type Mode = 'add' | 'rename' | 'delete' | null;
 
interface ProjectPickerProps {
  canEdit?: boolean; // Ad değiştirme ve silme görünsün mü?
}
 
const ProjectPicker: React.FC<ProjectPickerProps> = ({ canEdit = false }) => {
  const {
    projects, selectedId, selectProject, addProject, renameSelected, deleteSelected,
  } = useProjectStore();
  const tasks = useTaskStore((state) => state.tasks);
  const [mode, setMode] = useState<Mode>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [name, setName] = useState('');
 
  const uid = auth.currentUser?.uid ?? '';
  const selected = projects.find((project) => project.id === selectedId);
  const isOwner = !!uid && selected?.createdBy === uid;
 
  const open = (next: Mode) => {
    setMode(next);
    setHasError(false);
    setName(next === 'rename' ? selected?.name ?? '' : '');
  };
 
  const run = async (action: () => Promise<boolean>) => {
    if (isSaving) return;
    setIsSaving(true);
    const isSaved = await action();
    setIsSaving(false);
    setHasError(!isSaved);
    if (isSaved) setMode(null);
  };
 
  const handleSaveName = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    run(() => (mode === 'rename' ? renameSelected(trimmed) : addProject(trimmed, uid)));
  };
 
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
      >
        <TouchableOpacity style={styles.addChip} onPress={() => open(mode === 'add' ? null : 'add')}>
          <Text style={styles.addText}>{mode === 'add' ? '✕ Vazgeç' : '＋ Yeni proje'}</Text>
        </TouchableOpacity>
        {projects.map((project) => {
          const isSelected = project.id === selectedId;
          const taskCount = tasks.filter((task) => task.projectId === project.id).length;
          return (
            <TouchableOpacity
              key={project.id}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => {
                selectProject(project.id);
                open(null);
              }}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                📁 {project.name} ({taskCount})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
 
      {canEdit && isOwner && mode === null && (
        <View style={styles.form}>
          <TouchableOpacity onPress={() => open('rename')}>
            <Text style={styles.link}>✏️ Adını değiştir</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => open('delete')}>
            <Text style={[styles.link, { color: colors.danger }]}>🗑️ Projeyi sil</Text>
          </TouchableOpacity>
        </View>
      )}
 
      {(mode === 'add' || mode === 'rename') && (
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Proje adı"
            placeholderTextColor={colors.textMuted}
            maxLength={40}
            onSubmitEditing={handleSaveName}
          />
          {mode === 'rename' && (
            <TouchableOpacity style={styles.cancelBtn} onPress={() => open(null)}>
              <Text style={styles.cancelText}>Vazgeç</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveName} disabled={isSaving}>
            <Text style={styles.saveText}>{mode === 'rename' ? 'Kaydet' : 'Oluştur'}</Text>
          </TouchableOpacity>
        </View>
      )}
 
      {mode === 'delete' && (
        <View style={styles.confirm}>
          <Text style={styles.confirmText}>
            "{selected?.name}" ve içindeki bütün görevler silinsin mi? Bu işlem geri alınamaz.
          </Text>
          <View style={styles.confirmActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => open(null)}>
              <Text style={styles.cancelText}>Vazgeç</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.danger }]}
              onPress={() => run(deleteSelected)}
              disabled={isSaving}
            >
              <Text style={styles.saveText}>Evet, sil</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      {hasError && <Text style={styles.error}>İşlem tamamlanamadı. Tekrar dene.</Text>}
    </View>
  );
};
 
const styles = StyleSheet.create({
  container: { gap: 8, paddingVertical: 8 },
  list: { gap: 8, paddingHorizontal: 16 },
  chip: {
    paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16,
    borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: colors.primary + '33' },
  chipText: { color: colors.textSecondary, fontSize: 13 },
  chipTextSelected: { color: colors.textPrimary, fontWeight: '700' },
  addChip: {
    paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16,
    borderWidth: 1, borderColor: colors.primary, borderStyle: 'dashed',
  },
  addText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  form: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
  input: {
    flex: 1, color: colors.textPrimary, backgroundColor: colors.surfaceElevated,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14,
  },
  saveBtn: {
    justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10,
    backgroundColor: colors.primary,
  },
  saveText: { color: colors.textPrimary, fontWeight: '700', fontSize: 13 },
  link: { color: colors.primary, fontSize: 12, fontWeight: '600', paddingVertical: 4 },
  cancelBtn: {
    justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10,
    borderWidth: 1, borderColor: colors.divider,
  },
  cancelText: { color: colors.textSecondary, fontSize: 13 },
  confirm: {
    marginHorizontal: 16, padding: 12, gap: 10, borderRadius: 12,
    borderWidth: 1, borderColor: colors.danger, backgroundColor: colors.danger + '22',
  },
  confirmText: { color: colors.textPrimary, fontSize: 13, lineHeight: 19 },
  confirmActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  error: { color: colors.danger, fontSize: 12, paddingHorizontal: 16 },
});
 
export default ProjectPicker;
