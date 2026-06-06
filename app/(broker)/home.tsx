import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/authStore';
import { Colors, Shadow } from '../../constants/theme';

function StatCard({ emoji, label, value, color }: { emoji: string; label: string; value: number; color?: string }) {
  return (
    <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16, flex: 1 }, Shadow.sm]}>
      <Text style={{ fontSize: 26 }}>{emoji}</Text>
      <Text style={{ fontSize: 22, fontWeight: '800', color: color ?? Colors.gray900, marginTop: 8 }}>{value}</Text>
      <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

export default function BrokerHome() {
  const { user } = useAuthStore();

  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ['broker_stats', user?.id],
    queryFn: async () => {
      if (!user) return { listings: 0, leads: 0, newLeads: 0 };
      const [{ count: listings }, { count: leads }, { count: newLeads }] = await Promise.all([
        supabase.from('properties').select('*', { count: 'exact', head: true }).eq('broker_id', user.id),
        supabase.from('leads').select('*', { count: 'exact', head: true }).eq('broker_id', user.id),
        supabase.from('leads').select('*', { count: 'exact', head: true }).eq('broker_id', user.id).eq('status', 'new'),
      ]);
      return { listings: listings ?? 0, leads: leads ?? 0, newLeads: newLeads ?? 0 };
    },
    enabled: !!user,
  });

  const { data: recentLeads } = useQuery({
    queryKey: ['broker_recent_leads', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('leads')
        .select('*, property:properties(title,district), buyer:users!buyer_id(name,phone)')
        .eq('broker_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(5);
      return data ?? [];
    },
    enabled: !!user,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScrollView refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}>
        <View style={{ padding: 20 }}>
          <Text style={{ fontSize: 13, color: Colors.gray500 }}>Welcome back 👋</Text>
          <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 20 }}>{user?.name}</Text>

          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
            <StatCard emoji="🏘️" label="Listings" value={stats?.listings ?? 0} />
            <StatCard emoji="📥" label="Total Leads" value={stats?.leads ?? 0} color={Colors.info} />
            <StatCard emoji="🆕" label="New Leads" value={stats?.newLeads ?? 0} color={Colors.warning} />
          </View>

          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
            {[
              { emoji: '➕', label: 'Add Listing', route: '/(broker)/listings/add' },
              { emoji: '📥', label: 'Leads', route: '/(broker)/leads/index' },
              { emoji: '💬', label: 'Messages', route: '/(broker)/chat/index' },
            ].map((a) => (
              <TouchableOpacity key={a.label} onPress={() => router.push(a.route as any)}
                style={[{ flex: 1, backgroundColor: Colors.white, borderRadius: 14, padding: 14, alignItems: 'center' }, Shadow.sm]}>
                <Text style={{ fontSize: 26 }}>{a.emoji}</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.gray700, marginTop: 6, textAlign: 'center' }}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>Recent Leads</Text>
          {(recentLeads ?? []).length === 0 ? (
            <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 24, alignItems: 'center' }, Shadow.sm]}>
              <Text style={{ fontSize: 32, marginBottom: 8 }}>📭</Text>
              <Text style={{ color: Colors.gray400, textAlign: 'center' }}>No leads yet.</Text>
            </View>
          ) : (
            (recentLeads as any[]).map((lead) => (
              <TouchableOpacity key={lead.id} onPress={() => router.push(`/(broker)/leads/${lead.id}` as any)}
                style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 12 }, Shadow.sm]}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 20 }}>👤</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray900 }}>{lead.buyer?.name ?? 'Buyer'}</Text>
                  <Text style={{ fontSize: 12, color: Colors.gray500 }}>🏠 {lead.property?.title}</Text>
                  <Text style={{ fontSize: 11, color: Colors.gray400 }}>📱 {lead.buyer?.phone}</Text>
                </View>
                <View style={{ backgroundColor: lead.status === 'new' ? Colors.warningLight : Colors.primaryLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: lead.status === 'new' ? Colors.warning : Colors.primaryDark }}>{lead.status.toUpperCase()}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
