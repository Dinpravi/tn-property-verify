import React from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChatThreads } from '../../../hooks/useChat';
import { Colors, Shadow } from '../../../constants/theme';
import Avatar from '../../../components/ui/Avatar';

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function ChatList() {
  const { data: messages, isLoading, refetch } = useChatThreads();

  // Deduplicate into threads
  const threads = React.useMemo(() => {
    if (!messages) return [];
    const seen = new Set<string>();
    const result: any[] = [];
    for (const msg of messages as any[]) {
      const other = msg.sender?.id === (messages as any[])[0]?.receiver?.id ? msg.sender : msg.receiver;
      const key = other?.id;
      if (!key || seen.has(key)) continue;
      seen.add(key);
      result.push({ other, last_message: msg });
    }
    return result;
  }, [messages]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <FlatList
        data={threads}
        keyExtractor={(item) => item.other?.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ paddingTop: 8 }}
        ListHeaderComponent={
          <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, padding: 16, paddingBottom: 8 }}>
            💬 Messages
          </Text>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>💬</Text>
            <Text style={{ color: Colors.gray400 }}>No messages yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`chat/${item.other?.id}` as any)}
            style={{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}
          >
            <Avatar uri={item.other?.profile_photo} name={item.other?.name} size={50} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900 }}>{item.other?.name}</Text>
                <Text style={{ fontSize: 11, color: Colors.gray400 }}>{timeAgo(item.last_message?.created_at)}</Text>
              </View>
              <Text style={{ fontSize: 13, color: Colors.gray500, marginTop: 2 }} numberOfLines={1}>
                {item.last_message?.content}
              </Text>
            </View>
            {!item.last_message?.read && item.last_message?.receiver_id !== item.other?.id && (
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary }} />
            )}
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
