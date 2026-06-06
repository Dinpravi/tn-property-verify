import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { AmenityCache, AmenityType } from '../../types';
import { Colors } from '../../constants/theme';

const AMENITY_ICONS: Record<AmenityType, string> = {
  school: '🏫',
  hospital: '🏥',
  railway_station: '🚉',
  bus_stand: '🚌',
  airport: '✈️',
  highway: '🛣️',
  metro: '🚇',
  mall: '🏬',
  bank: '🏦',
};

const AMENITY_LABELS: Record<AmenityType, string> = {
  school: 'School',
  hospital: 'Hospital',
  railway_station: 'Railway Station',
  bus_stand: 'Bus Stand',
  airport: 'Airport',
  highway: 'Highway',
  metro: 'Metro Station',
  mall: 'Mall',
  bank: 'Bank',
};

interface AmenitiesListProps {
  amenities: AmenityCache[];
  loading?: boolean;
}

function distanceLabel(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)} km`;
}

function distanceColor(km: number): string {
  if (km <= 1) return Colors.success;
  if (km <= 3) return Colors.warning;
  return Colors.gray500;
}

export default function AmenitiesList({ amenities, loading }: AmenitiesListProps) {
  if (loading) {
    return (
      <View style={{ alignItems: 'center', paddingVertical: 20 }}>
        <ActivityIndicator color={Colors.primary} />
        <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 8 }}>Fetching nearby places...</Text>
      </View>
    );
  }

  if (amenities.length === 0) {
    return (
      <View style={{ padding: 16, backgroundColor: Colors.gray50, borderRadius: 12 }}>
        <Text style={{ fontSize: 13, color: Colors.gray400, textAlign: 'center' }}>
          Add Google Maps API key to see nearby amenities
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 10 }}>
      {amenities.map((a) => (
        <View
          key={a.id || a.type}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 12,
            backgroundColor: Colors.gray50,
            borderRadius: 12,
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 24 }}>{AMENITY_ICONS[a.type]}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.gray800 }} numberOfLines={1}>
              {a.name}
            </Text>
            <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 2 }}>
              {AMENITY_LABELS[a.type]}
              {a.rating ? ` • ⭐ ${a.rating.toFixed(1)}` : ''}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: distanceColor(a.distance_km) }}>
              {distanceLabel(a.distance_km)}
            </Text>
            <Text style={{ fontSize: 10, color: Colors.gray400 }}>away</Text>
          </View>
        </View>
      ))}
    </View>
  );
}
