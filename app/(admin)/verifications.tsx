import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Colors, Shadow } from '../../constants/theme';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';

export default function Verifications() {
  const qc = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['pending_properties'],
    queryFn: async () => {
      const { data } = await supabase
        .from('properties')
        .select('*, owner:users!owner_id(name, role, phone, verified), documents(*)')
        .eq('status', 'pending')
        .order('created_at', { ascending: true });
      return data ?? [];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status, trust_score }: { id: string; status: string; trust_score?: number }) => {
      const update: any = { status };
      if (trust_score !== undefined) update.trust_score = trust_score;
      const { error } = await supabase.from('properties').update(update).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pending_properties'] }),
    onError: (e: any) => Alert.alert('Error', e.message),
  });

  const approve = (p: any) => {
    Alert.alert('Approve Listing', `Approve "${p.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Approve', onPress: () => {
        const score = (p.rera_verified ? 3 : 0) + (p.patta_verified ? 2 : 0) + (p.ec_verified ? 2 : 0) + (p.owner?.verified ? 3 : 1);
        updateStatus.mutate({ id: p.id, status: 'active', trust_score: Math.min(score, 10) });
      }},
    ]);
  };

  const reject = (p: any) => {
    Alert.alert('Reject Listing', `Reject "${p.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reject', style: 'destructive', onPress: () => updateStatus.mutate({ id: p.id, status: 'rejected' }) },
    ]);
  };

  const verifyRera = async (propertyId: string) => {
    await supabase.from('properties').update({ rera_verified: true }).eq('id', propertyId);
    qc.invalidateQueries({ queryKey: ['pending_properties'] });
    Alert.alert('RERA Verified', 'Marked as RERA verified.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={data as any[] ?? []}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 14 }}
        ListHeaderComponent={
          <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 8 }}>
            ⏳ Pending Verifications ({data?.length ?? 0})
          </Text>
        }
        ListEmptyComponent={
          <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 32, alignItems: 'center' }, Shadow.sm]}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>✅</Text>
            <Text style={{ color: Colors.gray400 }}>All caught up! No pending reviews.</Text>
          </View>
        }
        renderItem={({ item: p }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 16 }, Shadow.md]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.gray900, flex: 1 }} numberOfLines={1}>{p.title}</Text>
              <Badge label={p.type.toUpperCase()} variant="neutral" />
            </View>
            <Text style={{ fontSize: 13, color: Colors.gray500 }}>📍 {p.area}, {p.district}</Text>
            <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primary, marginTop: 4 }}>₹{(p.price / 100000).toFixed(1)}L</Text>

            {/* Owner info */}
            <View style={{ backgroundColor: Colors.gray50, borderRadius: 10, padding: 10, marginTop: 10 }}>
              <Text style={{ fontSize: 12, color: Colors.gray500 }}>
                👤 {p.owner?.name} ({p.owner?.role}) • {p.owner?.phone}
              </Text>
              {p.rera_number && (
                <Text style={{ fontSize: 12, color: Colors.gray600, marginTop: 2 }}>🏛️ RERA: {p.rera_number}</Text>
              )}
            </View>

            {/* Docs */}
            {p.documents?.length > 0 && (
              <Text style={{ fontSize: 12, color: Colors.info, marginTop: 8 }}>
                📄 {p.documents.length} document(s) uploaded
              </Text>
            )}

            {/* Action row */}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              {p.rera_number && !p.rera_verified && (
                <TouchableOpacity onPress={() => verifyRera(p.id)}
                  style={{ flex: 1, padding: 8, borderRadius: 8, backgroundColor: Colors.infoLight, alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.info }}>✓ RERA</Text>
                </TouchableOpacity>
              )}
              <Button title="✓ Approve" onPress={() => approve(p)} size="sm" style={{ flex: 1 }} />
              <Button title="✗ Reject" onPress={() => reject(p)} size="sm" variant="danger" style={{ flex: 1 }} />
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
