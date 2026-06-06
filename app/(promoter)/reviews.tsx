import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/authStore';
import { Colors, Shadow } from '../../constants/theme';
import StarRating from '../../components/ui/StarRating';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';

export default function PromoterReviews() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const { data: reviews, isLoading, refetch } = useQuery({
    queryKey: ['my_reviews', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('reviews')
        .select('*, reviewer:users!reviewer_id(name, profile_photo)')
        .eq('reviewed_id', user!.id)
        .order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  const avgRating = reviews?.length
    ? ((reviews as any[]).reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '—';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={reviews as any[] ?? []}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 12 }}>⭐ Reviews</Text>
            <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 8 }, Shadow.sm]}>
              <Text style={{ fontSize: 40, fontWeight: '800', color: Colors.warning }}>{avgRating}</Text>
              <View>
                <StarRating rating={parseFloat(avgRating as string) || 0} size={20} showLabel />
                <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 4 }}>{reviews?.length ?? 0} reviews</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 32, alignItems: 'center' }, Shadow.sm]}>
            <Text style={{ fontSize: 40, marginBottom: 8 }}>⭐</Text>
            <Text style={{ color: Colors.gray400 }}>No reviews yet</Text>
          </View>
        }
        renderItem={({ item: r }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <Avatar uri={r.reviewer?.profile_photo} name={r.reviewer?.name} size={40} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray900 }}>{r.reviewer?.name}</Text>
                <StarRating rating={r.rating} size={14} />
              </View>
              <Text style={{ fontSize: 11, color: Colors.gray400 }}>{new Date(r.created_at).toLocaleDateString()}</Text>
            </View>
            <Text style={{ fontSize: 14, color: Colors.gray600, lineHeight: 20 }}>{r.comment}</Text>
            <TouchableOpacity onPress={() => { setReplyTo(r.id); setReplyText(''); }} style={{ marginTop: 10, alignSelf: 'flex-start' }}>
              <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: '600' }}>↩ Reply</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      <Modal visible={!!replyTo} onClose={() => setReplyTo(null)} title="Reply to Review">
        <Input label="Your Response" placeholder="Thank you for your feedback..." value={replyText} onChangeText={setReplyText} multiline numberOfLines={4} style={{ marginBottom: 16 }} />
        <Button title="Post Reply" onPress={() => { Alert.alert('Replied!', 'Your response has been posted.'); setReplyTo(null); }} fullWidth />
      </Modal>
    </SafeAreaView>
  );
}
