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

export default function PromoterHome() {
  const { user } = useAuthStore();

  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ['promoter_stats', user?.id],
    queryFn: async () => {
      if (!user) return { totalProps: 0, totalLeads: 0, activeProps: 0 };
      const [{ count: totalProps }, { count: totalLeads }, { count: activeProps }] = await Promise.all([
        supabase.from('properties').select('*', { count: 'exact', head: true }).eq('owner_id', user.id),
        supabase.from('leads').select('*', { count: 'exact', head: true }).eq('promoter_id', user.id),
        supabase.from('properties').select('*', { count: 'exact', head: true }).eq('owner_id', user.id).eq('status', 'active'),
      ]);
      return { totalProps: totalProps ?? 0, totalLeads: totalLeads ?? 0, activeProps: activeProps ?? 0 };
    },
    enabled: !!user,
  });

  const { data: recentLeads } = useQuery({
    queryKey: ['recent_leads_promoter', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('leads')
        .select('*, property:properties(title,district), buyer:users!buyer_id(name,phone)')
        .eq('promoter_id', user!.id)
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
            <StatCard emoji="🏗️" label="Projects" value={stats?.totalProps ?? 0} />
            <StatCard emoji="✅" label="Active" value={stats?.activeProps ?? 0} color={Colors.primary} />
            <StatCard emoji="📥" label="Leads" value={stats?.totalLeads ?? 0} color={Colors.info} />
          </View>

          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
            {[
              { emoji: '➕', label: 'Add Project', route: '/(promoter)/projects/add' },
              { emoji: '📥', label: 'Leads', route: '/(promoter)/leads/index' },
              { emoji: '📄', label: 'Documents', route: '/(promoter)/documents' },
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
              <Text style={{ color: Colors.gray400, textAlign: 'center' }}>No leads yet. Add a project to get started.</Text>
            </View>
          ) : (
            (recentLeads as any[]).map((lead) => (
              <View key={lead.id} style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 14, marginBottom: 10 }, Shadow.sm]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray900 }}>{lead.buyer?.name ?? 'Buyer'}</Text>
                  <View style={{ backgroundColor: Colors.primaryLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primaryDark }}>{lead.status.toUpperCase()}</Text>
                  </View>
                </View>
                <Text style={{ fontSize: 12, color: Colors.gray500 }}>🏗️ {lead.property?.title}</Text>
                <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 2 }}>📱 {lead.buyer?.phone}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
