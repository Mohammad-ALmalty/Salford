// src/screens/Main/ChatAdminScreen.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import KeyboardView from '../../components/common/KeyboardView';
import notifee, { AndroidImportance } from '@notifee/react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../../components/common/Header';
import { useTheme } from '../../theme/ThemeProvider';
import { useAuth } from '../../hooks/useAuth';
import { apiErrorMessage } from '../../api/client';
import { spacing } from '../../constants/spacing';
import { chatService, ChatMessage } from '../../services/chat.service';

const ChatAdminScreen = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);
  const isFirstLoad = useRef(true);

  // ─── جلب الرسائل في الوقت الفعلي ──────────────────────────────────────────

  useEffect(() => {
    if (!user?.id) return;

    // البدء في مراقبة الرسائل
    let unsubscribe: (() => void) | undefined;
    let closed = false;

    // البدء في جلب الرسائل
    chatService.getMessages(user.id, (newMessages) => {
      // إشعار عند وصول رسالة جديدة من الإدمن (فقط إذا لم يكن التحميل الأول)
      if (!isFirstLoad.current && newMessages.length > 0) {
        const lastMsg = newMessages[newMessages.length - 1];
        if (lastMsg.senderType === 'admin') {
          onDisplayNotification(lastMsg.text);
        }
      }

      setMessages(newMessages);
      setLoading(false);
      isFirstLoad.current = false;

      // تمرير لآخر رسالة
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }).then((unsub) => {
      // قد تُغلق الشاشة قبل اكتمال التحميل
      if (closed) unsub();
      else unsubscribe = unsub;
    }).catch(() => setLoading(false));

    return () => {
      closed = true;
      if (unsubscribe) unsubscribe();
    };
  }, [user?.id]);

  // ─── الإشعارات ────────────────────────────────────────────────────────────

  const onDisplayNotification = async (message: string) => {
    // 1. طلب الصلاحيات
    await notifee.requestPermission();

    // 2. إنشاء القناة (مهم جداً للأندرويد لظهور الإشعار على الشاشة)
    const channelId = await notifee.createChannel({
      id: 'chat-messages',
      name: 'Chat Messages',
      importance: AndroidImportance.HIGH ?? 4, // 4 تعادل HIGH
      badge: true,
      vibration: true,
    });

    // 3. عرض الإشعار
    await notifee.displayNotification({
      title: '✉️ رسالة جديدة من الإدارة',
      body: message,
      android: {
        channelId,
        importance: AndroidImportance.HIGH ?? 4,
        pressAction: {
          id: 'default',
        },
        // إضافة أيقونة صغيرة إذا كانت متوفرة
        smallIcon: 'ic_notification',
        color: '#087E8B',
      },
      ios: {
        foregroundPresentationOptions: {
          alert: true,
          badge: true,
          sound: true,
        },
      },
    });
  };

  // ─── إرسال الرسالة ─────────────────────────────────────────────────────────

  const handleSend = async () => {
    if (inputText.trim() === '' || !user?.id) return;

    const textToSend = inputText.trim();
    const userName = user.displayName || 'User';
    setInputText('');

    try {
      await chatService.sendMessage(user.id, userName, textToSend, 'user');
    } catch (error) {
      setInputText(textToSend); // لا تضيع الرسالة عند فشل الإرسال
      Alert.alert('Message not sent', apiErrorMessage(error));
    }
  };

  // ─── عرض الرسالة ───────────────────────────────────────────────────────────

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isUser = item.senderType === 'user';
    const date = new Date(item.createdAt);

    return (
      <View
        style={[
          styles.messageWrapper,
          isUser ? styles.userWrapper : styles.adminWrapper,
        ]}
      >
        <View
          style={[
            styles.messageContainer,
            { backgroundColor: isUser ? theme.colors.primary : theme.colors.background.secondary },
            isUser ? styles.userMessage : styles.adminMessage,
          ]}
        >
          <Text style={[styles.messageText, { color: isUser ? '#FFF' : theme.colors.text.primary }]}>
            {item.text}
          </Text>
          <Text style={[styles.timestamp, { color: isUser ? 'rgba(255,255,255,0.7)' : theme.colors.text.tertiary }]}>
            {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardView style={[styles.container, { backgroundColor: theme.colors.background.primary }]}>
      <Header
        title="Chat with Admin"
        showNotification={false}
      />

      {loading ? (
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
      )}

        <View style={[styles.inputContainer, { backgroundColor: theme.colors.background.secondary, paddingBottom: insets.bottom + 10 }]}>
          <TextInput
            style={[styles.input, { color: theme.colors.text.primary }]}
            placeholder="Type a message..."
            placeholderTextColor={theme.colors.text.tertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: theme.colors.primary }]}
            onPress={handleSend}
          >
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
    </KeyboardView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  messageWrapper: {
    width: '100%',
    marginBottom: spacing.sm,
  },
  userWrapper: {
    alignItems: 'flex-end',
  },
  adminWrapper: {
    alignItems: 'flex-start',
  },
  messageContainer: {
    maxWidth: '80%',
    padding: spacing.md,
    borderRadius: 18,
  },
  userMessage: {
    borderBottomRightRadius: 4,
  },
  adminMessage: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    fontFamily: 'Montserrat-Medium',
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: spacing.sm,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  input: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    width: 60,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  sendText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
});

export default ChatAdminScreen;
