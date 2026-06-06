import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  Alert, RefreshControl, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/authStore';
import { Colors, Shadow } from '../../constants/theme';
import { TN_DISTRICTS } from '../../constants/districts';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

export default function Alerts() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ district: 'Chennai', min_price: '', max_price: '', type: 'new_listing' });
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const { data: alerts, isLoading, refetch } = useQuery({
    queryKey: ['my_alerts', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('alerts').select('*').eq('user_id', user!.id).order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  const addAlert = useMutation({
    mutationFn: async () => {
      if (!user) return;
      const { error } = await supabase.from('alerts').insert({
        user_id: user.id, type: form.type, district: form.district,
        min_price: form.min_price ? parseFloat(form.min_price) : null,
        max_price: form.max_price ? parseFloat(form.max_price) : null,
        active: true,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my_alerts'] });
      setShowAdd(false);
    },
    onError: (e: any) => Alert.alert('Error', e.message),
  });

  const toggleAlert = useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      await supabase.from('alerts').update({ active }).eq('id', id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my_alerts'] }),
  });

  const TYPE_LABELS: Record<string, string> = {
    new_listing: '🏠 New Listing', price_drop: '📉 Price Drop', govt_project: '🏛️ Govt Project',
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={alerts ?? []}
        keyExtractor={item => (item as any).id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900 }}>🔔 My Alerts</Text>
            <Button title="+ Add" onPress={() => setShowAdd(true)} size="sm" />
          </View>
        }
        ListEmptyComponent={
          <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 32, alignItems: 'center' }, Shadow.sm]}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🔕</Text>
            <Text style={{ fontSize: 15, fontWeight: '600', color: Colors.gray600 }}>No alerts set</Text>
            <Text style={{ fontSize: 13, color: Colors.gray400, marginTop: 4, textAlign: 'center' }}>
              Get notified when new properties match your criteria
            </Text>
            <Button title="Create Alert" onPress={() => setShowAdd(true)} variant="outline" style={{ marginTop: 16 }} />
          </View>
        }
        renderItem={({ item }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray900 }}>
                {TYPE_LABELS[(item as any).type] ?? (item as any).type}
              </Text>
              <Switch
                value={(item as any).active}
                onValueChange={(v) => toggleAlert.mutate({ id: (item as any).id, active: v })}
                trackColor={{ true: Colors.primary }}
              />
            </View>
            <Text style={{ fontSize: 13, color: Colors.gray600, marginTop: 4 }}>📍 {(item as any).district}</Text>
            {((item as any).min_price || (item as any).max_price) && (
              <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 2 }}>
                💰 ₹{(item as any).min_price ? ((item as any).min_price / 100000).toFixed(0) + 'L' : '0'} – {(item as any).max_price ? '₹' + ((item as any).max_price / 100000).toFixed(0) + 'L' : 'Any'}
              </Text>
            )}
          </View>
        )}
      />
      <Modal visible={showAdd} onClose={() => setShowAdd(false)} title="New Alert">
        <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.gray700, marginBottom: 8 }}>Alert Type</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
          {[{ v: 'new_listing', l: '🏠 Listing' }, { v: 'price_drop', l: '📉 Price Drop' }, { v: 'govt_project', l: '🏛️ Govt' }].map(opt => (
            <TouchableOpacity key={opt.v} onPress={() => set('type', opt.v)}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: form.type === opt.v ? Colors.primary : Colors.gray100, alignItems: 'center' }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: form.type === opt.v ? Colors.white : Colors.gray600 }}>{opt.l}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.gray700, marginBottom: 8 }}>District</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
          {TN_DISTRICTS.slice(0, 8).map(d => (
            <TouchableOpacity key={d} onPress={() => set('district', d)}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: form.district === d ? Colors.primary : Colors.gray100 }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: form.district === d ? Colors.white : Colors.gray600 }}>{d}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          <Input label="Min Price (₹)" placeholder="2000000" value={form.min_price} onChangeText={v => set('min_price', v)} keyboardType="numeric" style={{ flex: 1 }} />
          <Input label="Max Price (₹)" placeholder="8000000" value={form.max_price} onChangeText={v => set('max_price', v)} keyboardType="numeric" style={{ flex: 1 }} />
        </View>
        <Button title="Save Alert" onPress={() => addAlert.mutate()} loading={addAlert.isPending} fullWidth />
      </Modal>
    </SafeAreaView>
  );
}
