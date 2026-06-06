import React from 'react';
import { View, Text } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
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

const AMENITY_COLORS: Record<AmenityType, string> = {
  school: '#3b82f6',
  hospital: '#ef4444',
  railway_station: '#8b5cf6',
  bus_stand: '#f59e0b',
  airport: '#06b6d4',
  highway: '#6b7280',
  metro: '#8b5cf6',
  mall: '#ec4899',
  bank: '#10b981',
};

interface AmenitiesMarkersProps {
  amenities: AmenityCache[];
  propertyLat: number;
  propertyLng: number;
}

export default function AmenitiesMarkers({
  amenities,
  propertyLat,
  propertyLng,
}: AmenitiesMarkersProps) {
  // Calculate lat/lng for each amenity based on distance & rough bearing
  // (In production use Google Places lat/lng directly)
  return (
    <>
      {amenities.map((amenity, index) => {
        // Approximate position offset based on index for display
        const angle = (index * 60 * Math.PI) / 180;
        const distDeg = amenity.distance_km / 111; // ~111km per degree
        const lat = propertyLat + distDeg * Math.cos(angle);
        const lng = propertyLng + distDeg * Math.sin(angle);

        return (
          <Marker
            key={amenity.id || `${amenity.type}-${index}`}
            coordinate={{ latitude: lat, longitude: lng }}
            title={amenity.name}
            description={`${amenity.distance_km.toFixed(1)} km away`}
          >
            {/* Custom marker */}
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: AMENITY_COLORS[amenity.type] ?? Colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 2,
                borderColor: Colors.white,
              }}
            >
              <Text style={{ fontSize: 16 }}>{AMENITY_ICONS[amenity.type]}</Text>
            </View>

            {/* Callout popup */}
            <Callout tooltip>
              <View
                style={{
                  backgroundColor: Colors.white,
                  borderRadius: 10,
                  padding: 10,
                  minWidth: 140,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: Colors.gray200,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.gray900 }}>
                  {amenity.name}
                </Text>
                <Text style={{ fontSize: 11, color: Colors.gray500, marginTop: 2 }}>
                  {AMENITY_ICONS[amenity.type]} {amenity.distance_km.toFixed(1)} km away
                </Text>
                {amenity.rating && (
                  <Text style={{ fontSize: 11, color: Colors.warning, marginTop: 2 }}>
                    ⭐ {amenity.rating.toFixed(1)}
                  </Text>
                )}
              </View>
            </Callout>
          </Marker>
        );
      })}
    </>
  );
}
