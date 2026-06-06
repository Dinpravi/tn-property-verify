import React from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../stores/authStore';
import { Colors, Shadow } from '../../../constants/theme';
import Badge from '../../../components/ui/Badge';

export default function BrokerListings() {
  const { user } = useAuthStore();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['broker_listings', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('properties').select('*').eq('broker_id', user!.id).order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900 }}>🏘️ My Listings</Text>
            <TouchableOpacity onPress={() => router.push('/(broker)/listings/add')}
              style={{ backgroundColor: Colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 }}>
              <Text style={{ color: Colors.white, fontWeight: '700', fontSize: 13 }}>+ Add</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🏘️</Text>
            <Text style={{ color: Colors.gray400 }}>No listings yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900, flex: 1 }} numberOfLines={1}>{item.title}</Text>
              <Badge label={item.status.toUpperCase()} variant={item.status === 'active' ? 'success' : 'warning'} />
            </View>
            <Text style={{ fontSize: 13, color: Colors.gray500 }}>📍 {item.area}, {item.district}</Text>
            <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primary, marginTop: 8 }}>₹{(item.price / 100000).toFixed(1)}L</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
