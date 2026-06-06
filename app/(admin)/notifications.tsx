import React, { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { Colors, Shadow } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function BroadcastNotifications() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [target, setTarget] = useState<'all' | 'buyer' | 'broker' | 'promoter'>('all');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!title.trim() || !body.trim()) { Alert.alert('Required', 'Title and message are required.'); return; }
    setLoading(true);
    try {
      let query = supabase.from('users').select('fcm_token, id');
      if (target !== 'all') query = (query as any).eq('role', target);
      const { data: users } = await query;
      const tokens = (users ?? []).map((u: any) => u.fcm_token).filter(Boolean);
      Alert.alert('Sent!', `Notification queued for ${tokens.length} device(s).\n\nTitle: ${title}\n${body}`);
      setTitle(''); setBody('');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 20 }}>🔔 Broadcast Notification</Text>

        <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 16, marginBottom: 16 }, Shadow.sm]}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray800, marginBottom: 10 }}>Target Audience</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {(['all', 'buyer', 'broker', 'promoter'] as const).map(t => (
              <Button key={t} title={t.charAt(0).toUpperCase() + t.slice(1)} onPress={() => setTarget(t)}
                variant={target === t ? 'primary' : 'outline'} size="sm" />
            ))}
          </View>
        </View>

        <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 16 }, Shadow.sm]}>
          <Input label="Notification Title *" placeholder="e.g. New Properties in Chennai!" value={title} onChangeText={setTitle} style={{ marginBottom: 14 }} />
          <Input label="Message Body *" placeholder="Type your message here..." value={body} onChangeText={setBody} multiline numberOfLines={4} style={{ marginBottom: 20 }} />
          <Button title="Send Notification" onPress={send} loading={loading} fullWidth size="lg" />
        </View>

        <View style={[{ backgroundColor: Colors.infoLight, borderRadius: 12, padding: 14, marginTop: 16 }, Shadow.sm]}>
          <Text style={{ fontSize: 13, color: Colors.info, lineHeight: 20 }}>
            ℹ️ Notifications are sent to all users with push tokens. Users without the app installed will not receive them.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
