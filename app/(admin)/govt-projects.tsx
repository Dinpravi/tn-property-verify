import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { Colors, Shadow } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import { TN_DISTRICTS } from '../../constants/districts';

const TYPES = ['metro', 'highway', 'sipcot', 'tidco', 'smart_city', 'airport', 'port', 'other'];
const STATUSES = ['announced', 'approved', 'ongoing', 'completed'];
const STATUS_VARIANT: Record<string, 'info' | 'warning' | 'success' | 'neutral'> = {
  announced: 'info', approved: 'warning', ongoing: 'warning', completed: 'success',
};

export default function GovtProjectsAdmin() {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', type: 'metro', status: 'announced',
    district: 'Chennai', latitude: '', longitude: '', radius_km: '5', expected_year: '', source_url: '',
  });
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['all_govt_projects'],
    queryFn: async () => {
      const { data } = await supabase.from('govt_projects').select('*').order('created_at', { ascending: false });
      return data ?? [];
    },
  });

  const addProject = useMutation({
    mutationFn: async () => {
      if (!form.name || !form.latitude || !form.longitude) throw new Error('Name and coordinates required');
      const { error } = await supabase.from('govt_projects').insert({
        name: form.name, description: form.description, type: form.type,
        status: form.status, district: form.district,
        latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude),
        radius_km: parseFloat(form.radius_km || '5'),
        expected_year: form.expected_year ? parseInt(form.expected_year) : null,
        source_url: form.source_url || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['all_govt_projects'] }); setShowAdd(false); },
    onError: (e: any) => Alert.alert('Error', e.message),
  });

  const deleteProject = (id: string) => {
    Alert.alert('Delete', 'Delete this project?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await supabase.from('govt_projects').delete().eq('id', id);
        qc.invalidateQueries({ queryKey: ['all_govt_projects'] });
      }},
    ]);
  };

  const TYPE_ICONS: Record<string, string> = { metro: '🚇', highway: '🛣️', sipcot: '🏭', tidco: '🏭', smart_city: '🌆', airport: '✈️', port: '⚓', other: '🏗️' };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={data as any[] ?? []}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: Colors.gray900 }}>🏛️ Govt Projects</Text>
            <Button title="+ Add" onPress={() => setShowAdd(true)} size="sm" />
          </View>
        }
        ListEmptyComponent={
          <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 24, alignItems: 'center' }, Shadow.sm]}>
            <Text style={{ color: Colors.gray400 }}>No projects. Add government projects to show buyers.</Text>
          </View>
        }
        renderItem={({ item: p }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 14 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <Text style={{ fontSize: 22 }}>{TYPE_ICONS[p.type] ?? '🏗️'}</Text>
              <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray900, flex: 1 }} numberOfLines={1}>{p.name}</Text>
              <Badge label={p.status.toUpperCase()} variant={STATUS_VARIANT[p.status] ?? 'neutral'} />
            </View>
            <Text style={{ fontSize: 12, color: Colors.gray500 }}>📍 {p.district} • {p.radius_km}km radius</Text>
            {p.expected_year && <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 2 }}>Expected: {p.expected_year}</Text>}
            <TouchableOpacity onPress={() => deleteProject(p.id)} style={{ marginTop: 8, alignSelf: 'flex-end' }}>
              <Text style={{ fontSize: 12, color: Colors.danger }}>🗑 Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      <Modal visible={showAdd} onClose={() => setShowAdd(false)} title="Add Govt Project">
        <Input label="Project Name *" placeholder="e.g. Chennai Metro Phase 3" value={form.name} onChangeText={v => set('name', v)} style={{ marginBottom: 12 }} />
        <Input label="Description" placeholder="Brief description..." value={form.description} onChangeText={v => set('description', v)} multiline numberOfLines={2} style={{ marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
          <Input label="Latitude *" placeholder="13.0827" value={form.latitude} onChangeText={v => set('latitude', v)} keyboardType="numeric" style={{ flex: 1 }} />
          <Input label="Longitude *" placeholder="80.2707" value={form.longitude} onChangeText={v => set('longitude', v)} keyboardType="numeric" style={{ flex: 1 }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
          <Input label="Radius (km)" placeholder="5" value={form.radius_km} onChangeText={v => set('radius_km', v)} keyboardType="numeric" style={{ flex: 1 }} />
          <Input label="Expected Year" placeholder="2027" value={form.expected_year} onChangeText={v => set('expected_year', v)} keyboardType="numeric" style={{ flex: 1 }} />
        </View>
        <Input label="Source URL" placeholder="https://..." value={form.source_url} onChangeText={v => set('source_url', v)} autoCapitalize="none" style={{ marginBottom: 16 }} />
        <Button title="Add Project" onPress={() => addProject.mutate()} loading={addProject.isPending} fullWidth />
      </Modal>
    </SafeAreaView>
  );
}
