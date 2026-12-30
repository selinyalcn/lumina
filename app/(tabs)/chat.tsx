// app/(tabs)/chat.tsx
// LUMINA — AI Chat-to-Board Ekranı
 
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors } from '@/constants/colors';
import { PROJECT_ID } from '@/constants/config';
import { auth } from '@/services/firebase/firebaseConfig';
import { useGemini } from '@/hooks/useGemini';
import { useTaskStore } from '@/store/taskStore';
 
 
interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}
 
export default function ChatScreen() {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: '0',
      text: '👋 Merhaba! Görev oluşturmak için mesaj yaz. Örnek: "Renk paletini güncelle, @TasarimciAli yapsın, yarın 17:00\'a kadar bitsin."',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
 
  const { isLoading, error, processMessage } = useGemini();
  const { pendingTask, conflictWarning, approvePendingTask, rejectPendingTask } = useTaskStore();
 
  // ─── Mesaj Gönder ────────────────────────────────────────
  const handleSend = async () => {
    if (!message.trim() || isLoading) return;
 
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      text: message,
      isUser: true,
      timestamp: new Date(),
    };
 
    setChatHistory((prev) => [...prev, userMsg]);
    setMessage('');
 
    // Gemini'ye gönder
    await processMessage(message, PROJECT_ID);
 
    // AI cevabı ekle
    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      text: '🤖 Görevi analiz ettim! Aşağıdaki kartı incele ve onayla veya reddet.',
      isUser: false,
      timestamp: new Date(),
    };
    setChatHistory((prev) => [...prev, aiMsg]);
 
    scrollRef.current?.scrollToEnd({ animated: true });
  };
 
  // ─── Onayla ──────────────────────────────────────────────
  const handleApprove = async () => {
    await approvePendingTask(auth.currentUser?.uid ?? '');
    const msg: ChatMessage = {
      id: Date.now().toString(),
      text: '✅ Görev başarıyla oluşturuldu ve Kanban Board\'a eklendi!',
      isUser: false,
      timestamp: new Date(),
    };
    setChatHistory((prev) => [...prev, msg]);
  };
 
  // ─── Reddet ──────────────────────────────────────────────
  const handleReject = () => {
    rejectPendingTask();
    const msg: ChatMessage = {
      id: Date.now().toString(),
      text: '❌ Görev reddedildi. Yeni bir komut yazabilirsin.',
      isUser: false,
      timestamp: new Date(),
    };
    setChatHistory((prev) => [...prev, msg]);
  };
 
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      {/* Chat Mesajları */}
      <ScrollView
        ref={scrollRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {chatHistory.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.bubble,
              msg.isUser ? styles.userBubble : styles.aiBubble,
            ]}
          >
            <Text style={[
              styles.bubbleText,
              msg.isUser ? styles.userText : styles.aiText,
            ]}>
              {msg.text}
            </Text>
          </View>
        ))}
 
        {/* Yükleniyor */}
        {isLoading && (
          <View style={styles.aiBubble}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.aiText}> Analiz ediliyor...</Text>
          </View>
        )}
 
        {/* Hata */}
        {error && (
          <View style={[styles.aiBubble, { backgroundColor: colors.danger + '33' }]}>
            <Text style={[styles.aiText, { color: colors.danger }]}>{error}</Text>
          </View>
        )}
 
        {/* Görev Önizleme Kartı */}
        {pendingTask && (
          <View style={styles.previewCard}>
            {/* Çakışma Uyarısı */}
            {conflictWarning?.hasConflict && (
              <View style={styles.conflictBanner}>
                <Text style={styles.conflictText}>{conflictWarning.message}</Text>
              </View>
            )}
 
            <Text style={styles.previewTitle}>{pendingTask.title}</Text>
            <Text style={styles.previewDesc}>{pendingTask.description}</Text>
 
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>👤 Atanan:</Text>
              <Text style={styles.previewValue}>{pendingTask.assigneeDisplayName}</Text>
            </View>
 
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>📅 Deadline:</Text>
              <Text style={styles.previewValue}>
                {new Date(pendingTask.deadline).toLocaleDateString('tr-TR')}
              </Text>
            </View>
 
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>🎯 Öncelik:</Text>
              <Text style={[
                styles.previewValue,
                {
                  color: pendingTask.priority === 'high'
                    ? colors.danger
                    : pendingTask.priority === 'medium'
                    ? colors.warning
                    : colors.success
                }
              ]}>
                {pendingTask.priority === 'high' ? 'Yüksek'
                  : pendingTask.priority === 'medium' ? 'Orta' : 'Düşük'}
              </Text>
            </View>
 
            {/* Alt Görevler */}
            {pendingTask.subtasks && pendingTask.subtasks.length > 0 && (
              <View style={styles.subtaskSection}>
                <Text style={styles.previewLabel}>📋 Alt Görevler:</Text>
                {pendingTask.subtasks.map((s, i) => (
                  <Text key={i} style={styles.subtaskItem}>• {s.title}</Text>
                ))}
              </View>
            )}
 
            {/* Onayla / Reddet */}
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.rejectBtn} onPress={handleReject}>
                <Text style={styles.rejectText}>✕ Reddet</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.approveBtn} onPress={handleApprove}>
                <Text style={styles.approveText}>✓ Onayla</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
 
      {/* Mesaj Girişi */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={message}
          onChangeText={setMessage}
          placeholder="Görev komutunu yaz..."
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!message.trim() || isLoading) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!message.trim() || isLoading}
        >
          <Text style={styles.sendText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: 16,
    gap: 12,
  },
  bubble: {
    maxWidth: '85%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 4,
  },
  userBubble: {
    backgroundColor: colors.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: colors.surface,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: colors.textPrimary,
  },
  aiText: {
    color: colors.textSecondary,
  },
  previewCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.primary + '66',
    gap: 10,
    marginTop: 8,
  },
  conflictBanner: {
    backgroundColor: colors.warning + '33',
    borderRadius: 8,
    padding: 8,
  },
  conflictText: {
    color: colors.warning,
    fontSize: 13,
    fontWeight: '600',
  },
  previewTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  previewDesc: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  previewRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  previewLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  previewValue: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  subtaskSection: {
    gap: 4,
  },
  subtaskItem: {
    color: colors.textSecondary,
    fontSize: 12,
    marginLeft: 8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: colors.danger,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  rejectText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  approveBtn: {
    flex: 1,
    backgroundColor: colors.success,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  approveText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  inputRow: {
    flexDirection: 'row',
    padding: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    backgroundColor: colors.primary,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: colors.border,
  },
  sendText: {
    color: colors.textPrimary,
    fontSize: 18,
  },
});