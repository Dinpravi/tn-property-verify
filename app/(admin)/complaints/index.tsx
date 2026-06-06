import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { Colors, Shadow } from '../../../constants/theme';
import Badge from '../../../components/ui/Badge';

const STATUS_VARIANT: Record<string, 'warning' | 'info' | 'success' | 'neutral'> = {
  open: 'warning', under_review: 'info', resolved: 'success', closed: 'neutral',
};

export default function AdminComplaints() {
  const qc = useQueryClient();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['all_complaints'],
    queryFn: async () => {
      const { data } = await supabase
        .from('complaints')
        .select('*, buyer:users!buyer_id(name, phone)')
        .order('created_at', { ascending: false });
      return data ?? [];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await supabase.from('complaints').update({ status }).eq('id', id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['all_complaints'] }),
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={data as any[] ?? []}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={<Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 8 }}>⚠️ All Complaints</Text>}
        ListEmptyComponent={
          <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 32, alignItems: 'center' }, Shadow.sm]}>
            <Text style={{ fontSize: 40, marginBottom: 8 }}>✅</Text>
            <Text style={{ color: Colors.gray400 }}>No complaints</Text>
          </View>
        }
        renderItem={({ item: c }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.gray900 }}>{c.buyer?.name}</Text>
              <Badge label={c.status.replace('_', ' ').toUpperCase()} variant={STATUS_VARIANT[c.status] ?? 'neutral'} />
            </View>
            <Text style={{ fontSize: 13, color: Colors.gray600, lineHeight: 18 }} numberOfLines={2}>{c.description}</Text>
            <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 4 }}>{new Date(c.created_at).toLocaleDateString()}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              {c.status === 'open' && (
                <TouchableOpacity onPress={() => updateStatus.mutate({ id: c.id, status: 'under_review' })}
                  style={{ flex: 1, padding: 8, borderRadius: 8, backgroundColor: Colors.infoLight, alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.info }}>Start Review</Text>
                </TouchableOpacity>
              )}
              {c.status === 'under_review' && (
                <TouchableOpacity onPress={() => updateStatus.mutate({ id: c.id, status: 'resolved' })}
                  style={{ flex: 1, padding: 8, borderRadius: 8, backgroundColor: Colors.successLight, alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.primaryDark }}>Mark Resolved</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
