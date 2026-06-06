import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { supabase } from '../../lib/supabase';
import { Colors, Shadow } from '../../constants/theme';
import { useTranslation } from '../../hooks/useTranslation';
import { verifyReraNumber } from '../../lib/rera';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { Property } from '../../types';
import { router } from 'expo-router';

export default function Verify() {
  const { t } = useTranslation();
  const [address, setAddress] = useState('');
  const [reraNumber, setReraNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [reraLoading, setReraLoading] = useState(false);
  const [results, setResults] = useState<Property[]>([]);
  const [reraResult, setReraResult] = useState<any>(null);
  const [searched, setSearched] = useState(false);

  const searchByAddress = async () => {
    if (!address.trim()) return;
    setLoading(true);
    setSearched(true);
    setResults([]);
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .ilike('address', `%${address.trim()}%`)
        .eq('status', 'active')
        .limit(10);
      if (error) throw error;
      setResults(data ?? []);
    } catch {
      Alert.alert('Error', 'Search failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const verifyRera = async () => {
    if (!reraNumber.trim()) return;
    setReraLoading(true);
    setReraResult(null);
    try {
      const result = await verifyReraNumber(reraNumber.trim());
      setReraResult(result);
    } catch {
      Alert.alert('Error', 'RERA verification failed.');
    } finally {
      setReraLoading(false);
    }
  };

  const useMyLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Location permission is needed to search nearby properties.');
      return;
    }
    setLoading(true);
    try {
      const loc = await Location.getCurrentPositionAsync({});
      const [place] = await Location.reverseGeocodeAsync(loc.coords);
      const addr = [place.street, place.district, place.city].filter(Boolean).join(', ');
      setAddress(addr);
      // Search nearby in DB
      const { data } = await supabase
        .from('properties')
        .select('*')
        .eq('status', 'active')
        .limit(10);
      setResults(data ?? []);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: Colors.gray900, marginBottom: 4 }}>
          🔍 {t('verifyProperty')}
        </Text>
        <Text style={{ fontSize: 13, color: Colors.gray500, marginBottom: 24 }}>
          சொத்தை சரிபார்க்கவும் — Check any property before investing
        </Text>

        {/* Address search */}
        <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 16, marginBottom: 16 }, Shadow.sm]}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>
            📍 Search by Address / Survey Number
          </Text>
          <Input
            placeholder="Enter address, area, or survey number..."
            value={address}
            onChangeText={setAddress}
            style={{ marginBottom: 12 }}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              title="Search"
              onPress={searchByAddress}
              loading={loading}
              style={{ flex: 1 }}
            />
            <Button
              title="📍 Use My Location"
              onPress={useMyLocation}
              variant="outline"
              style={{ flex: 1 }}
            />
          </View>
        </View>

        {/* RERA verification */}
        <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 16, marginBottom: 24 }, Shadow.sm]}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>
            🏛️ Verify RERA Number
          </Text>
          <Input
            placeholder="e.g. TN/01/2024/00123"
            value={reraNumber}
            onChangeText={setReraNumber}
            autoCapitalize="characters"
            style={{ marginBottom: 12 }}
          />
          <Button title="Verify RERA" onPress={verifyRera} loading={reraLoading} variant="secondary" fullWidth />

          {reraResult && (
            <View style={{ marginTop: 16, padding: 14, backgroundColor: Colors.gray50, borderRadius: 12 }}>
              <Badge
                label={reraResult.status === 'valid' ? '✓ RERA Valid' : '✗ Not Found / Expired'}
                variant={reraResult.status === 'valid' ? 'success' : 'danger'}
                style={{ marginBottom: 10 }}
              />
              {reraResult.project_name && (
                <Text style={{ fontSize: 14, color: Colors.gray700, marginBottom: 4 }}>
                  Project: <Text style={{ fontWeight: '700' }}>{reraResult.project_name}</Text>
                </Text>
              )}
              <Text style={{ fontSize: 12, color: Colors.primary, marginTop: 8 }}>
                Tap to view on tnrera.in →
              </Text>
            </View>
          )}
        </View>

        {/* Search results */}
        {searched && (
          <View>
            <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>
              {results.length > 0 ? `${results.length} properties found` : 'No properties found'}
            </Text>
            {loading ? (
              <ActivityIndicator color={Colors.primary} />
            ) : results.length === 0 ? (
              <View style={[{ backgroundColor: Colors.white, borderRadius: 16, padding: 24, alignItems: 'center' }, Shadow.sm]}>
                <Text style={{ fontSize: 32, marginBottom: 8 }}>🏚️</Text>
                <Text style={{ fontSize: 14, color: Colors.gray500, textAlign: 'center' }}>
                  No listed properties found for this location.{'\n'}
                  You can still check the map view for satellite imagery.
                </Text>
                <Button
                  title="Open Map View"
                  onPress={() => router.push('/(buyer)/map')}
                  variant="outline"
                  style={{ marginTop: 14 }}
                />
              </View>
            ) : (
              results.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => router.push(`/(buyer)/property/${p.id}`)}
                  style={[{ backgroundColor: Colors.white, borderRadius: 14, padding: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }, Shadow.sm]}
                >
                  <Text style={{ fontSize: 32 }}>🏠</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900 }} numberOfLines={1}>{p.title}</Text>
                    <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>📍 {p.area}, {p.district}</Text>
                    <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
                      {p.rera_verified && <Badge label="RERA ✓" variant="success" />}
                      {p.flood_zone && <Badge label={`⚠️ ${p.flood_zone}`} variant="warning" />}
                    </View>
                  </View>
                  <Text style={{ color: Colors.gray400, fontSize: 18 }}>›</Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

import { TouchableOpacity } from 'react-native';
