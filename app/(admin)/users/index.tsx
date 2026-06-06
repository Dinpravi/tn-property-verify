import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { Colors, Shadow } from '../../../constants/theme';
import Avatar from '../../../components/ui/Avatar';
import Badge from '../../../components/ui/Badge';

const ROLE_VARIANT: Record<string, 'success' | 'info' | 'warning' | 'neutral'> = {
  buyer: 'neutral', broker: 'info', promoter: 'warning', admin: 'success',
};

export default function AdminUsers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['all_users'],
    queryFn: async () => {
      const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false }).limit(100);
      return data ?? [];
    },
  });

  const toggleVerify = useMutation({
    mutationFn: async ({ id, verified }: { id: string; verified: boolean }) => {
      await supabase.from('users').update({ verified }).eq('id', id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['all_users'] }),
  });

  const filtered = (data as any[] ?? []).filter(u =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.phone?.includes(search)
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        ListHeaderComponent={
          <View style={{ marginBottom: 8 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 12 }}>👥 Users ({data?.length ?? 0})</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: 12, paddingHorizontal: 12, height: 44, gap: 8, borderWidth: 1, borderColor: Colors.gray200 }}>
              <Text style={{ fontSize: 16 }}>🔍</Text>
              <TextInput value={search} onChangeText={setSearch} placeholder="Search by name or phone..." placeholderTextColor={Colors.gray400} style={{ flex: 1, fontSize: 14, color: Colors.gray900 }} />
            </View>
          </View>
        }
        renderItem={({ item: u }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 14 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar uri={u.profile_photo} name={u.name} size={44} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray900 }}>{u.name || 'No Name'}</Text>
                <Text style={{ fontSize: 12, color: Colors.gray500 }}>{u.phone}</Text>
                <Text style={{ fontSize: 11, color: Colors.gray400 }}>{new Date(u.created_at).toLocaleDateString()}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Badge label={u.role.toUpperCase()} variant={ROLE_VARIANT[u.role] ?? 'neutral'} />
                <TouchableOpacity
                  onPress={() => toggleVerify.mutate({ id: u.id, verified: !u.verified })}
                  style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: u.verified ? Colors.successLight : Colors.dangerLight }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: u.verified ? Colors.primaryDark : Colors.danger }}>
                    {u.verified ? '✓ Verified' : '✗ Unverified'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            {u.subscription_plan && u.subscription_plan !== 'free' && (
              <View style={{ marginTop: 8, flexDirection: 'row' }}>
                <Badge label={u.subscription_plan.replace('_', ' ').toUpperCase()} variant="success" />
              </View>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}
