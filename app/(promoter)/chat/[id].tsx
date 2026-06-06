import React, { useState, useRef, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMessages, useSendMessage } from '../../../hooks/useChat';
import { useAuthStore } from '../../../stores/authStore';
import { Colors, Shadow } from '../../../constants/theme';
import Avatar from '../../../components/ui/Avatar';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';

export default function ChatWindow() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const [text, setText] = useState('');
  const listRef = useRef<FlatList>(null);

  const { data: messages, isLoading } = useMessages(id!);
  const { mutate: sendMessage, isPending } = useSendMessage();

  const { data: otherUser } = useQuery({
    queryKey: ['user', id],
    queryFn: async () => {
      const { data } = await supabase.from('users').select('id,name,profile_photo,role,verified').eq('id', id!).single();
      return data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if ((messages ?? []).length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  const send = () => {
    if (!text.trim() || !id) return;
    sendMessage({ receiverId: id, content: text.trim() });
    setText('');
  };

  const isMine = (senderId: string) => senderId === user?.id;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }} edges={['bottom']}>
      {/* Header */}
      <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }, Shadow.sm]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 22, color: Colors.gray600 }}>←</Text>
        </TouchableOpacity>
        <Avatar uri={otherUser?.profile_photo} name={otherUser?.name} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.gray900 }}>{otherUser?.name ?? '...' }</Text>
          <Text style={{ fontSize: 12, color: Colors.gray500 }}>{otherUser?.role}</Text>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <FlatList
          ref={listRef}
          data={messages ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          ListEmptyComponent={
            isLoading ? null : (
              <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                <Text style={{ fontSize: 32, marginBottom: 8 }}>👋</Text>
                <Text style={{ color: Colors.gray400 }}>Say hello to {otherUser?.name}!</Text>
              </View>
            )
          }
          renderItem={({ item }) => {
            const mine = isMine(item.sender_id);
            return (
              <View style={{ alignItems: mine ? 'flex-end' : 'flex-start' }}>
                <View style={{
                  maxWidth: '78%',
                  backgroundColor: mine ? Colors.primary : Colors.gray100,
                  paddingHorizontal: 14, paddingVertical: 10,
                  borderRadius: 18,
                  borderBottomRightRadius: mine ? 4 : 18,
                  borderBottomLeftRadius: mine ? 18 : 4,
                }}>
                  <Text style={{ fontSize: 15, color: mine ? Colors.white : Colors.gray900, lineHeight: 20 }}>
                    {item.content}
                  </Text>
                </View>
                <Text style={{ fontSize: 10, color: Colors.gray400, marginTop: 3, marginHorizontal: 4 }}>
                  {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {mine && (item.read ? ' ✓✓' : ' ✓')}
                </Text>
              </View>
            );
          }}
        />

        {/* Input */}
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10, borderTopWidth: 1, borderTopColor: Colors.gray100 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor={Colors.gray400}
            style={{ flex: 1, backgroundColor: Colors.gray50, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: Colors.gray900, maxHeight: 100 }}
            multiline
          />
          <TouchableOpacity
            onPress={send}
            disabled={!text.trim() || isPending}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: text.trim() ? Colors.primary : Colors.gray200, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontSize: 18, color: Colors.white }}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
