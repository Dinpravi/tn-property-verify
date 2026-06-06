import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { supabase, uploadFile } from '../../../lib/supabase';
import { useAuthStore } from '../../../stores/authStore';
import { Colors } from '../../../constants/theme';
import { TN_DISTRICTS, PROPERTY_TYPES } from '../../../constants/districts';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { useQueryClient } from '@tanstack/react-query';

export default function AddProject() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [form, setForm] = useState({
    title: '', description: '', type: 'plot', price: '',
    price_per_sqft: '', area_sqft: '', survey_number: '',
    address: '', area: '', city: '', district: 'Chennai', pincode: '',
    rera_number: '', latitude: '', longitude: '',
  });
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const pickPhotos = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ allowsMultipleSelection: true, quality: 0.8, mediaTypes: 'images' as any });
    if (!result.canceled) setPhotos((p) => [...p, ...result.assets.map((a) => a.uri)].slice(0, 8));
  };

  const submit = async () => {
    if (!form.title || !form.price || !form.address || !form.district) {
      Alert.alert('Missing fields', 'Title, price, address and district are required.'); return;
    }
    if (!user) return;
    setLoading(true);
    try {
      const photoUrls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        const url = await uploadFile('property-photos', `${user.id}/${Date.now()}_${i}.jpg`, photos[i], 'image/jpeg');
        photoUrls.push(url);
      }
      const { error } = await supabase.from('properties').insert({
        title: form.title, description: form.description, type: form.type,
        price: parseFloat(form.price),
        price_per_sqft: form.price_per_sqft ? parseFloat(form.price_per_sqft) : null,
        area_sqft: form.area_sqft ? parseFloat(form.area_sqft) : null,
        survey_number: form.survey_number || null,
        latitude: parseFloat(form.latitude || '13.0827'), longitude: parseFloat(form.longitude || '80.2707'),
        address: form.address, area: form.area, city: form.city || form.district,
        district: form.district, pincode: form.pincode || null,
        owner_id: user.id, rera_number: form.rera_number || null,
        photos: photoUrls, status: 'pending', trust_score: 3,
      });
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ['promoter_stats'] });
      Alert.alert('Submitted!', 'Your project has been submitted for review.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <TouchableOpacity onPress={() => router.back()}><Text style={{ fontSize: 22 }}>←</Text></TouchableOpacity>
            <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900 }}>Add Project</Text>
          </View>
          <Input label="Project Title *" placeholder="e.g. Green Valley Plots" value={form.title} onChangeText={(v) => set('title', v)} style={{ marginBottom: 14 }} />
          <Input label="Description" placeholder="Describe the project..." value={form.description} onChangeText={(v) => set('description', v)} multiline numberOfLines={3} style={{ marginBottom: 14 }} />
          <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.gray700, marginBottom: 6 }}>Property Type *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {PROPERTY_TYPES.map((t) => (
                <TouchableOpacity key={t.value} onPress={() => set('type', t.value)}
                  style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: form.type === t.value ? Colors.primary : Colors.gray100 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: form.type === t.value ? Colors.white : Colors.gray600 }}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
            <Input label="Price (₹) *" placeholder="4500000" value={form.price} onChangeText={(v) => set('price', v)} keyboardType="numeric" style={{ flex: 1 }} />
            <Input label="Price/sq.ft" placeholder="3500" value={form.price_per_sqft} onChangeText={(v) => set('price_per_sqft', v)} keyboardType="numeric" style={{ flex: 1 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
            <Input label="Area (sq.ft)" placeholder="1200" value={form.area_sqft} onChangeText={(v) => set('area_sqft', v)} keyboardType="numeric" style={{ flex: 1 }} />
            <Input label="Survey No." placeholder="123/4A" value={form.survey_number} onChangeText={(v) => set('survey_number', v)} style={{ flex: 1 }} />
          </View>
          <Input label="Full Address *" placeholder="Door no., street..." value={form.address} onChangeText={(v) => set('address', v)} style={{ marginBottom: 14 }} />
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
            <Input label="Locality" placeholder="Anna Nagar" value={form.area} onChangeText={(v) => set('area', v)} style={{ flex: 1 }} />
            <Input label="Pincode" placeholder="600001" value={form.pincode} onChangeText={(v) => set('pincode', v)} keyboardType="numeric" maxLength={6} style={{ flex: 1 }} />
          </View>
          <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.gray700, marginBottom: 6 }}>District *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {TN_DISTRICTS.slice(0, 12).map((d) => (
                <TouchableOpacity key={d} onPress={() => set('district', d)}
                  style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, backgroundColor: form.district === d ? Colors.primary : Colors.gray100 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: form.district === d ? Colors.white : Colors.gray600 }}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <Input label="RERA Number" placeholder="TN/01/2024/XXXXX" value={form.rera_number} onChangeText={(v) => set('rera_number', v)} autoCapitalize="characters" style={{ marginBottom: 14 }} />
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
            <Input label="Latitude" placeholder="13.0827" value={form.latitude} onChangeText={(v) => set('latitude', v)} keyboardType="numeric" style={{ flex: 1 }} />
            <Input label="Longitude" placeholder="80.2707" value={form.longitude} onChangeText={(v) => set('longitude', v)} keyboardType="numeric" style={{ flex: 1 }} />
          </View>
          <TouchableOpacity onPress={pickPhotos} style={{ borderWidth: 2, borderColor: Colors.gray200, borderStyle: 'dashed', borderRadius: 12, padding: 20, alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 28 }}>📷</Text>
            <Text style={{ fontSize: 13, color: Colors.gray500, marginTop: 6 }}>Add Photos ({photos.length}/8)</Text>
          </TouchableOpacity>
          <Button title="Submit for Review" onPress={submit} loading={loading} fullWidth size="lg" />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
