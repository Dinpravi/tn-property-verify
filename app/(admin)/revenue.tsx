import React from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Colors, Shadow } from '../../constants/theme';
import Badge from '../../components/ui/Badge';

export default function Revenue() {
  const { data: subs, isLoading, refetch } = useQuery({
    queryKey: ['all_subscriptions'],
    queryFn: async () => {
      const { data } = await supabase
        .from('subscriptions')
        .select('*, user:users(name, phone, role)')
        .order('created_at', { ascending: false })
        .limit(50);
      return data ?? [];
    },
  });

  const { data: stats } = useQuery({
    queryKey: ['revenue_stats'],
    queryFn: async () => {
      const { data } = await supabase.from('subscriptions').select('amount, status, plan');
      const active = (data ?? []).filter((s: any) => s.status === 'active');
      const total = active.reduce((sum: number, s: any) => sum + (s.amount ?? 0), 0);
      const byPlan: Record<string, number> = {};
      active.forEach((s: any) => { byPlan[s.plan] = (byPlan[s.plan] ?? 0) + 1; });
      return { total, byPlan, count: active.length };
    },
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={subs as any[] ?? []}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        ListHeaderComponent={
          <View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 16 }}>💰 Revenue</Text>
            <View style={[{ backgroundColor: Colors.primary, borderRadius: 16, padding: 20, marginBottom: 16 }, Shadow.md]}>
              <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>Active Monthly MRR</Text>
              <Text style={{ fontSize: 32, fontWeight: '800', color: Colors.white, marginTop: 4 }}>
                ₹{(stats?.total ?? 0).toLocaleString()}
              </Text>
              <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>
                {stats?.count ?? 0} active subscriptions
              </Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 8 }}>Recent Subscriptions</Text>
          </View>
        }
        renderItem={({ item: s }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }, Shadow.sm]}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray900 }}>{s.user?.name}</Text>
              <Text style={{ fontSize: 12, color: Colors.gray500 }}>{s.plan} • {s.user?.role}</Text>
              <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2 }}>{new Date(s.created_at).toLocaleDateString()}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.primary }}>₹{s.amount}</Text>
              <Badge label={s.status.toUpperCase()} variant={s.status === 'active' ? 'success' : 'neutral'} />
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
