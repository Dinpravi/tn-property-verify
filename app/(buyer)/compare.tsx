import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePropertyStore } from '../../stores/propertyStore';
import { Colors, Shadow } from '../../constants/theme';
import TrustScore from '../../components/property/TrustScore';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';

function Row({ label, values }: { label: string; values: (string | number | React.ReactNode)[] }) {
  return (
    <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
      <View style={{ width: 100, padding: 10, backgroundColor: Colors.gray50 }}>
        <Text style={{ fontSize: 11, fontWeight: '600', color: Colors.gray500 }}>{label}</Text>
      </View>
      {values.map((v, i) => (
        <View key={i} style={{ flex: 1, padding: 10, borderLeftWidth: 1, borderLeftColor: Colors.gray100 }}>
          {typeof v === 'string' || typeof v === 'number'
            ? <Text style={{ fontSize: 13, color: Colors.gray800, fontWeight: '500' }}>{v || '—'}</Text>
            : v}
        </View>
      ))}
    </View>
  );
}

export default function Compare() {
  const { compareList, removeFromCompare, clearCompare } = usePropertyStore();

  if (compareList.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>📊</Text>
        <Text style={{ fontSize: 18, fontWeight: '700', color: Colors.gray900, marginBottom: 8 }}>Compare Properties</Text>
        <Text style={{ fontSize: 14, color: Colors.gray500, textAlign: 'center', marginBottom: 24 }}>
          Add up to 3 properties to compare them side-by-side.
          Tap the compare icon on any property listing.
        </Text>
        <Button title="Browse Properties" onPress={() => router.push('/(buyer)/search')} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: Colors.gray900 }}>📊 Compare</Text>
        <TouchableOpacity onPress={clearCompare}>
          <Text style={{ fontSize: 13, color: Colors.danger }}>Clear All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <ScrollView>
          {/* Property names header */}
          <View style={{ flexDirection: 'row' }}>
            <View style={{ width: 100, padding: 10, backgroundColor: Colors.gray50 }} />
            {compareList.map(p => (
              <View key={p.id} style={{ flex: 1, minWidth: 150, padding: 10, borderLeftWidth: 1, borderLeftColor: Colors.gray100 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.gray900 }} numberOfLines={2}>{p.title}</Text>
                <Text style={{ fontSize: 11, color: Colors.gray400, marginTop: 2 }}>📍 {p.district}</Text>
                <TouchableOpacity onPress={() => removeFromCompare(p.id)} style={{ marginTop: 6 }}>
                  <Text style={{ fontSize: 11, color: Colors.danger }}>Remove</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <Row label="Price" values={compareList.map(p => `₹${(p.price / 100000).toFixed(1)}L`)} />
          <Row label="Price/sqft" values={compareList.map(p => p.price_per_sqft ? `₹${p.price_per_sqft.toLocaleString()}` : '—')} />
          <Row label="Area" values={compareList.map(p => p.area_sqft ? `${p.area_sqft.toLocaleString()} sq.ft` : '—')} />
          <Row label="Type" values={compareList.map(p => p.type.toUpperCase())} />
          <Row label="Trust Score" values={compareList.map(p => <TrustScore key={p.id} score={p.trust_score} />)} />
          <Row label="RERA" values={compareList.map(p => p.rera_verified ? '✅ Verified' : '❌ No')} />
          <Row label="Patta" values={compareList.map(p => p.patta_verified ? '✅ Verified' : '❌ No')} />
          <Row label="EC" values={compareList.map(p => p.ec_verified ? '✅ Verified' : '❌ No')} />
          <Row label="Flood Zone" values={compareList.map(p => p.flood_zone ?? 'Unknown')} />
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}
