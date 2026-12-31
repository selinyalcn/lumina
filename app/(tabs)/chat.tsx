// app/(tabs)/chat.tsx
// LUMINA — AI Chat-to-Board Ekranı
 
import React, { useCallback, useState, useRef } from 'react';
import { useFocusEffect } from 'expo-router';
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
import { auth } from '@/services/firebase/firebaseConfig';
import ProjectPicker from '@/components/project/ProjectPicker';
import { useProjectStore } from '@/store/projectStore';
import { initialAcceptance } from '@/utils/taskPermissions';
import TaskPreviewCard from '@/components/chat/TaskPreviewCard';
import TeamPicker from '@/components/chat/TeamPicker';
import { getAllUsers, UserProfile } from '@/services/firebase/usersService';
import { useGemini } from '@/hooks/useGemini';
import { PendingTask, useTaskStore } from '@/store/taskStore';
 
 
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
 
  const selectedProjectId = useProjectStore((state) => state.selectedId);
  const { isLoading, error, processMessage } = useGemini();
  const { pendingTasks, approvePendingTask, rejectPendingTask, acceptSuggestion } = useTaskStore();
 
  // ─── Ekip Listesi (ekran her açıldığında yenilenir) ──────
  const [members, setMembers] = useState<UserProfile[]>([]);
  useFocusEffect(
    useCallback(() => {
      getAllUsers().then((users) => setMembers(users.filter((u) => u.displayName)));
    }, [])
  );
 
  const handleMention = (member: UserProfile) => {
    // Boşluklar kaldırılır: "Ayşe Yılmaz" → "@AyşeYılmaz"
    const mention = `@${member.displayName.replace(/\s/g, '')}`;
    setMessage((prev) => (prev.trim() ? `${prev.trimEnd()} ${mention} ` : `${mention} `));
  };
 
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
    const isReady = await processMessage(message, selectedProjectId);
    if (!isReady) {
      setMessage(message); // Hata aşağıda gösterilir, mesaj yeniden gönderilebilsin
      return;
    }
 
    const count = useTaskStore.getState().pendingTasks.length;
    addAiMessage(
      count > 1
        ? `🤖 ${count} görev hazır. Her kart yalnızca kendi kişisine gider, incele ve gönder.`
        : '🤖 Görevi analiz ettim! Aşağıdaki kartı incele, uygunsa gönder.'
    );
  };
 
  const addAiMessage = (text: string) => {
    const msg: ChatMessage = {
      id: `${Date.now()}_${Math.random()}`,
      text,
      isUser: false,
      timestamp: new Date(),
    };
    setChatHistory((prev) => [...prev, msg]);
  };
 
  // ─── Gönder ──────────────────────────────────────────────
  const handleApprove = async ({ key, task }: PendingTask) => {
    const uid = auth.currentUser?.uid ?? '';
    const isSaved = await approvePendingTask(key, uid, auth.currentUser?.displayName ?? '');
 
    if (!isSaved) {
      addAiMessage(`⚠️ "${task.title}" kaydedilemedi. Bağlantını kontrol edip tekrar gönder.`);
    } else if (initialAcceptance(task.assigneeId, uid) === 'pending') {
      addAiMessage(`✅ "${task.title}" gönderildi. ${task.assigneeDisplayName} kabul edince başlayacak.`);
    } else {
      addAiMessage(`✅ "${task.title}" oluşturuldu ve panoya eklendi!`);
    }
  };
 
  // ─── Vazgeç ──────────────────────────────────────────────
  const handleReject = ({ key, task }: PendingTask) => {
    rejectPendingTask(key);
    addAiMessage(`❌ "${task.title}" iptal edildi.`);
  };
 
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      {/* Görevin ekleneceği proje */}
      <ProjectPicker />
 
      {/* Chat Mesajları */}
      <ScrollView
        ref={scrollRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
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
 
        {/* Görev Önizleme Kartları */}
        {pendingTasks.map((item) => (
          <TaskPreviewCard
            key={item.key}
            item={item}
            onApprove={() => handleApprove(item)}
            onReject={() => handleReject(item)}
            onAcceptSuggestion={() => acceptSuggestion(item.key)}
          />
        ))}
      </ScrollView>
 
      {/* Ekip */}
      <TeamPicker members={members} onSelect={handleMention} />
 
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