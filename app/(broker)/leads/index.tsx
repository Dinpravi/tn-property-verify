import React from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../stores/authStore';
import { Colors, Shadow } from '../../../constants/theme';

const STATUS_COLORS: Record<string, string> = {
  new: Colors.warning, contacted: Colors.info, site_visit: Colors.primary,
  negotiating: '#8b5cf6', closed: Colors.success, lost: Colors.danger,
};

export default function BrokerLeads() {
  const { user } = useAuthStore();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['broker_leads', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('leads')
        .select('*, property:properties(title,district,price), buyer:users!buyer_id(name,phone,profile_photo)')
        .eq('broker_id', user!.id)
        .order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={data as any[] ?? []}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={<Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 8 }}>📥 Lead Inbox</Text>}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>📭</Text>
            <Text style={{ color: Colors.gray400 }}>No leads yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => router.push(`/(broker)/leads/${item.id}` as any)}
            style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 20 }}>👤</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900 }}>{item.buyer?.name}</Text>
                <Text style={{ fontSize: 12, color: Colors.gray500 }}>🏠 {item.property?.title}</Text>
                <Text style={{ fontSize: 12, color: Colors.gray500 }}>📍 {item.property?.district}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: STATUS_COLORS[item.status] + '20' }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: STATUS_COLORS[item.status] }}>{item.status.toUpperCase()}</Text>
                </View>
                <Text style={{ fontSize: 11, color: Colors.gray400 }}>₹{(item.property?.price / 100000).toFixed(1)}L</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
