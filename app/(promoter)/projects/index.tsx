import React from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../stores/authStore';
import { Colors, Shadow } from '../../../constants/theme';
import Badge from '../../../components/ui/Badge';

export default function MyProjects() {
  const { user } = useAuthStore();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['my_projects', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('properties').select('*').eq('owner_id', user!.id).order('created_at', { ascending: false });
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
            <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900 }}>My Projects</Text>
            <TouchableOpacity onPress={() => router.push('/(promoter)/projects/add')}
              style={{ backgroundColor: Colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 }}>
              <Text style={{ color: Colors.white, fontWeight: '700', fontSize: 13 }}>+ Add</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🏗️</Text>
            <Text style={{ color: Colors.gray400 }}>No projects yet. Add your first project!</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => router.push(`/(promoter)/projects/${item.id}` as any)}
            style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900, flex: 1 }} numberOfLines={1}>{item.title}</Text>
              <Badge label={item.status.toUpperCase()} variant={item.status === 'active' ? 'success' : item.status === 'pending' ? 'warning' : 'danger'} />
            </View>
            <Text style={{ fontSize: 13, color: Colors.gray500 }}>📍 {item.area}, {item.district}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primary }}>
                ₹{(item.price / 100000).toFixed(1)}L
              </Text>
              <Text style={{ fontSize: 12, color: Colors.gray400 }}>👁️ {item.views} views</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
