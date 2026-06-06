import React, { useState } from 'react';
import { View, Text, FlatList, Alert, RefreshControl, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { supabase, uploadFile } from '../../lib/supabase';
import { useAuthStore } from '../../stores/authStore';
import { Colors, Shadow } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';

const STATUS_VARIANT: Record<string, 'warning' | 'info' | 'success' | 'danger' | 'neutral'> = {
  open: 'warning', under_review: 'info', resolved: 'success', closed: 'neutral',
};

export default function Complaints() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [description, setDescription] = useState('');
  const [againstPhone, setAgainstPhone] = useState('');
  const [evidence, setEvidence] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const { data: complaints, isLoading, refetch } = useQuery({
    queryKey: ['my_complaints', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('complaints').select('*').eq('buyer_id', user!.id).order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  const pickEvidence = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ allowsMultipleSelection: true, quality: 0.7, mediaTypes: 'images' as any });
    if (!r.canceled) setEvidence(p => [...p, ...r.assets.map(a => a.uri)].slice(0, 3));
  };

  const submitComplaint = async () => {
    if (!description.trim()) { Alert.alert('Required', 'Please describe the issue.'); return; }
    if (!user) return;
    setLoading(true);
    try {
      const evidenceUrls: string[] = [];
      for (let i = 0; i < evidence.length; i++) {
        const url = await uploadFile('documents', `complaints/${user.id}/${Date.now()}_${i}.jpg`, evidence[i], 'image/jpeg');
        evidenceUrls.push(url);
      }
      const { error } = await supabase.from('complaints').insert({
        buyer_id: user.id,
        against_id: user.id, // placeholder — ideally resolved by phone lookup
        description: description.trim(),
        evidence_urls: evidenceUrls,
        status: 'open',
      });
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ['my_complaints'] });
      setShowAdd(false);
      setDescription('');
      setEvidence([]);
      Alert.alert('Complaint Filed', 'Your complaint has been submitted. We will review it within 48 hours.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={complaints ?? []}
        keyExtractor={item => (item as any).id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900 }}>⚠️ Complaints</Text>
              <Button title="+ File" onPress={() => setShowAdd(true)} size="sm" />
            </View>
            <TouchableOpacity onPress={() => Linking.openURL('https://tnrera.in/complaint')}
              style={[{ backgroundColor: Colors.infoLight, borderRadius: 12, padding: 12, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 10 }, Shadow.sm]}>
              <Text style={{ fontSize: 20 }}>🏛️</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.info }}>File on TNRERA directly</Text>
                <Text style={{ fontSize: 11, color: Colors.gray500 }}>Tap to open tnrera.in complaint portal</Text>
              </View>
              <Text style={{ color: Colors.info }}>→</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={
          <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 32, alignItems: 'center' }, Shadow.sm]}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>✅</Text>
            <Text style={{ fontSize: 15, fontWeight: '600', color: Colors.gray600 }}>No complaints filed</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 16 }, Shadow.sm]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ fontSize: 11, color: Colors.gray400 }}>{new Date((item as any).created_at).toLocaleDateString()}</Text>
              <Badge label={(item as any).status.replace('_', ' ').toUpperCase()} variant={STATUS_VARIANT[(item as any).status] ?? 'neutral'} />
            </View>
            <Text style={{ fontSize: 14, color: Colors.gray700, lineHeight: 20 }} numberOfLines={3}>{(item as any).description}</Text>
            {(item as any).admin_notes && (
              <View style={{ marginTop: 10, padding: 10, backgroundColor: Colors.primaryBg, borderRadius: 8 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: Colors.primaryDark }}>Admin response:</Text>
                <Text style={{ fontSize: 12, color: Colors.gray600, marginTop: 2 }}>{(item as any).admin_notes}</Text>
              </View>
            )}
          </View>
        )}
      />
      <Modal visible={showAdd} onClose={() => setShowAdd(false)} title="File a Complaint">
        <Input label="Describe the Issue *" placeholder="What happened? Be specific..." value={description} onChangeText={setDescription} multiline numberOfLines={4} style={{ marginBottom: 14 }} />
        <TouchableOpacity onPress={pickEvidence} style={{ borderWidth: 2, borderColor: Colors.gray200, borderStyle: 'dashed', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 20 }}>
          <Text style={{ fontSize: 24 }}>📎</Text>
          <Text style={{ fontSize: 13, color: Colors.gray500, marginTop: 4 }}>Add Evidence Photos ({evidence.length}/3)</Text>
        </TouchableOpacity>
        <Button title="Submit Complaint" onPress={submitComplaint} loading={loading} fullWidth />
      </Modal>
    </SafeAreaView>
  );
}
