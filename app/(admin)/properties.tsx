import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Colors, Shadow } from '../../constants/theme';
import Badge from '../../components/ui/Badge';

const STATUS_VARIANT: Record<string, 'success' | 'warning' | 'danger' | 'neutral'> = {
  active: 'success', pending: 'warning', rejected: 'danger', sold: 'neutral',
};

export default function AdminProperties() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('all');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin_all_properties', filter],
    queryFn: async () => {
      let q = supabase.from('properties').select('*, owner:users!owner_id(name,role)').order('created_at', { ascending: false }).limit(50);
      if (filter !== 'all') q = (q as any).eq('status', filter);
      const { data } = await q;
      return data ?? [];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await supabase.from('properties').update({ status }).eq('id', id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin_all_properties'] }),
  });

  const toggleFeatured = useMutation({
    mutationFn: async ({ id, featured }: { id: string; featured: boolean }) => {
      await supabase.from('properties').update({ featured }).eq('id', id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin_all_properties'] }),
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={data as any[] ?? []}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <View style={{ marginBottom: 8 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 12 }}>🏘️ All Properties</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {['all', 'active', 'pending', 'rejected'].map(s => (
                <TouchableOpacity key={s} onPress={() => setFilter(s)}
                  style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, backgroundColor: filter === s ? Colors.primary : Colors.white, borderWidth: 1, borderColor: filter === s ? Colors.primary : Colors.gray200 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: filter === s ? Colors.white : Colors.gray600 }}>{s.charAt(0).toUpperCase() + s.slice(1)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        }
        renderItem={({ item: p }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 14 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray900, flex: 1 }} numberOfLines={1}>{p.title}</Text>
              <Badge label={p.status.toUpperCase()} variant={STATUS_VARIANT[p.status] ?? 'neutral'} />
            </View>
            <Text style={{ fontSize: 12, color: Colors.gray500 }}>by {p.owner?.name} ({p.owner?.role})</Text>
            <Text style={{ fontSize: 12, color: Colors.gray500 }}>📍 {p.district} • ₹{(p.price / 100000).toFixed(1)}L</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              {p.status !== 'active' && (
                <TouchableOpacity onPress={() => updateStatus.mutate({ id: p.id, status: 'active' })}
                  style={{ flex: 1, padding: 8, borderRadius: 8, backgroundColor: Colors.successLight, alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.primaryDark }}>✓ Activate</Text>
                </TouchableOpacity>
              )}
              {p.status === 'active' && (
                <TouchableOpacity onPress={() => toggleFeatured.mutate({ id: p.id, featured: !p.featured })}
                  style={{ flex: 1, padding: 8, borderRadius: 8, backgroundColor: p.featured ? Colors.warningLight : Colors.gray100, alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: p.featured ? Colors.warning : Colors.gray600 }}>
                    {p.featured ? '⭐ Featured' : '☆ Feature'}
                  </Text>
                </TouchableOpacity>
              )}
              {p.status !== 'rejected' && (
                <TouchableOpacity onPress={() => updateStatus.mutate({ id: p.id, status: 'rejected' })}
                  style={{ flex: 1, padding: 8, borderRadius: 8, backgroundColor: Colors.dangerLight, alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.danger }}>✗ Reject</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
