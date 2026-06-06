import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Colors, Shadow } from '../../constants/theme';

function StatCard({ emoji, label, value, color, onPress }: { emoji: string; label: string; value: number; color?: string; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} disabled={!onPress}
      style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16, flex: 1 }, Shadow.sm]}>
      <Text style={{ fontSize: 26 }}>{emoji}</Text>
      <Text style={{ fontSize: 22, fontWeight: '800', color: color ?? Colors.gray900, marginTop: 8 }}>{value}</Text>
      <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ['admin_stats'],
    queryFn: async () => {
      const [
        { count: totalUsers }, { count: totalProps }, { count: pendingProps },
        { count: openComplaints }, { count: activeSubs },
      ] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }),
        supabase.from('properties').select('*', { count: 'exact', head: true }),
        supabase.from('properties').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('complaints').select('*', { count: 'exact', head: true }).eq('status', 'open'),
        supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      ]);
      return {
        totalUsers: totalUsers ?? 0, totalProps: totalProps ?? 0,
        pendingProps: pendingProps ?? 0, openComplaints: openComplaints ?? 0, activeSubs: activeSubs ?? 0,
      };
    },
  });

  const { data: pendingVerifications } = useQuery({
    queryKey: ['pending_verifications'],
    queryFn: async () => {
      const { data } = await supabase
        .from('properties')
        .select('*, owner:users!owner_id(name,role)')
        .eq('status', 'pending')
        .order('created_at', { ascending: true })
        .limit(5);
      return data ?? [];
    },
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScrollView refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}>
        <View style={{ padding: 20 }}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 20 }}>⚙️ Admin Dashboard</Text>

          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
            <StatCard emoji="👥" label="Total Users" value={stats?.totalUsers ?? 0} onPress={() => router.push('/(admin)/users/index' as any)} />
            <StatCard emoji="🏘️" label="Properties" value={stats?.totalProps ?? 0} onPress={() => router.push('/(admin)/properties')} />
          </View>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
            <StatCard emoji="⏳" label="Pending Review" value={stats?.pendingProps ?? 0} color={Colors.warning} onPress={() => router.push('/(admin)/verifications')} />
            <StatCard emoji="⚠️" label="Open Complaints" value={stats?.openComplaints ?? 0} color={Colors.danger} onPress={() => router.push('/(admin)/complaints/index' as any)} />
            <StatCard emoji="💳" label="Active Subs" value={stats?.activeSubs ?? 0} color={Colors.primary} onPress={() => router.push('/(admin)/revenue')} />
          </View>

          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
            {[
              { emoji: '🏛️', label: 'Govt Projects', route: '/(admin)/govt-projects' },
              { emoji: '🔔', label: 'Broadcast', route: '/(admin)/notifications' },
              { emoji: '📈', label: 'Revenue', route: '/(admin)/revenue' },
            ].map((a) => (
              <TouchableOpacity key={a.label} onPress={() => router.push(a.route as any)}
                style={[{ flex: 1, backgroundColor: Colors.white, borderRadius: 14, padding: 14, alignItems: 'center' }, Shadow.sm]}>
                <Text style={{ fontSize: 26 }}>{a.emoji}</Text>
                <Text style={{ fontSize: 12, fontWeight: '600', color: Colors.gray700, marginTop: 6, textAlign: 'center' }}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>⏳ Pending Approvals</Text>
          {(pendingVerifications ?? []).length === 0 ? (
            <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 20, alignItems: 'center' }, Shadow.sm]}>
              <Text style={{ color: Colors.gray400 }}>✅ All caught up!</Text>
            </View>
          ) : (
            (pendingVerifications as any[]).map((p) => (
              <TouchableOpacity key={p.id} onPress={() => router.push('/(admin)/verifications')}
                style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 12 }, Shadow.sm]}>
                <Text style={{ fontSize: 28 }}>🏠</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray900 }} numberOfLines={1}>{p.title}</Text>
                  <Text style={{ fontSize: 12, color: Colors.gray500 }}>by {p.owner?.name} ({p.owner?.role})</Text>
                </View>
                <View style={{ backgroundColor: Colors.warningLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.warning }}>REVIEW</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
