import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import MapView, { Marker, PROVIDER_GOOGLE, MapType, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { useProperties } from '../../hooks/useProperties';
import { Colors, Shadow } from '../../constants/theme';
import { Property } from '../../types';
import SatelliteToggle from '../../components/maps/SatelliteToggle';

// Chennai default center
const DEFAULT_REGION = {
  latitude: 13.0827,
  longitude: 80.2707,
  latitudeDelta: 0.2,
  longitudeDelta: 0.2,
};

export default function MapScreen() {
  const [mapType, setMapType] = useState<MapType>('standard');
  const [isReady, setIsReady] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const mapRef = useRef<MapView>(null);

  const { data: properties, isLoading } = useProperties();

  const goToMyLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const loc = await Location.getCurrentPositionAsync({});
    mapRef.current?.animateToRegion({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    }, 500);
  };

  const getTrustColor = (score: number) =>
    score >= 7 ? Colors.success : score >= 4 ? Colors.warning : Colors.danger;

  return (
    <View style={{ flex: 1 }}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        initialRegion={DEFAULT_REGION}
        mapType={mapType}
        showsUserLocation
        showsCompass
        showsScale
        onMapReady={() => setIsReady(true)}
        onPress={() => setSelectedProperty(null)}
      >
        {(properties ?? []).map((property) => (
          <Marker
            key={property.id}
            coordinate={{ latitude: property.latitude, longitude: property.longitude }}
            onPress={() => setSelectedProperty(property)}
          >
            {/* Price bubble marker */}
            <View
              style={[{
                backgroundColor: getTrustColor(property.trust_score),
                paddingHorizontal: 8,
                paddingVertical: 5,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: Colors.white,
              }, Shadow.sm]}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: Colors.white }}>
                ₹{(property.price / 100000).toFixed(0)}L
              </Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Loading overlay */}
      {!isReady && (
        <View style={[StyleSheet.absoluteFillObject, {
          backgroundColor: Colors.gray100,
          alignItems: 'center',
          justifyContent: 'center',
        }]}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={{ fontSize: 13, color: Colors.gray500, marginTop: 8 }}>
            Loading map...
          </Text>
        </View>
      )}

      {/* Top bar */}
      <View style={{
        position: 'absolute',
        top: 56,
        left: 16,
        right: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[{ backgroundColor: Colors.white, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }, Shadow.md]}
        >
          <Text style={{ fontSize: 20 }}>←</Text>
        </TouchableOpacity>

        <View style={[{ backgroundColor: Colors.white, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 }, Shadow.md]}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.gray700 }}>
            🏘️ {(properties ?? []).length} Properties
          </Text>
        </View>

        <SatelliteToggle
          isSatellite={mapType === 'satellite'}
          onToggle={() => setMapType(prev => prev === 'satellite' ? 'standard' : 'satellite')}
        />
      </View>

      {/* My Location button */}
      <TouchableOpacity
        onPress={goToMyLocation}
        style={[{
          position: 'absolute',
          bottom: selectedProperty ? 200 : 40,
          right: 16,
          backgroundColor: Colors.white,
          width: 44,
          height: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
        }, Shadow.md]}
      >
        <Text style={{ fontSize: 20 }}>📍</Text>
      </TouchableOpacity>

      {/* Legend */}
      <View style={[{
        position: 'absolute',
        bottom: selectedProperty ? 200 : 40,
        left: 16,
        backgroundColor: Colors.white,
        borderRadius: 12,
        padding: 10,
        gap: 4,
      }, Shadow.sm]}>
        {[
          { color: Colors.success, label: 'High Trust (7-10)' },
          { color: Colors.warning, label: 'Medium (4-6)' },
          { color: Colors.danger, label: 'Low (0-3)' },
        ].map(({ color, label }) => (
          <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
            <Text style={{ fontSize: 10, color: Colors.gray600 }}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Selected property card */}
      {selectedProperty && (
        <TouchableOpacity
          onPress={() => router.push(`/(buyer)/property/${selectedProperty.id}`)}
          style={[{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: Colors.white,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 20,
            paddingBottom: 36,
          }, Shadow.lg]}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: Colors.primary }}>
              ₹{(selectedProperty.price / 100000).toFixed(1)}L
            </Text>
            <View style={{
              backgroundColor: getTrustColor(selectedProperty.trust_score) + '20',
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 8,
            }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: getTrustColor(selectedProperty.trust_score) }}>
                Trust: {selectedProperty.trust_score.toFixed(1)}/10
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900, marginBottom: 4 }} numberOfLines={1}>
            {selectedProperty.title}
          </Text>
          <Text style={{ fontSize: 13, color: Colors.gray500 }}>
            📍 {selectedProperty.area}, {selectedProperty.district}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            {selectedProperty.area_sqft && (
              <View style={{ backgroundColor: Colors.gray100, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 11, color: Colors.gray600 }}>📐 {selectedProperty.area_sqft.toLocaleString()} sq.ft</Text>
              </View>
            )}
            {selectedProperty.rera_verified && (
              <View style={{ backgroundColor: Colors.successLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                <Text style={{ fontSize: 11, color: Colors.primaryDark }}>✓ RERA</Text>
              </View>
            )}
            <View style={{ backgroundColor: Colors.gray100, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
              <Text style={{ fontSize: 11, color: Colors.gray600 }}>{selectedProperty.type.toUpperCase()}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: '600', marginTop: 12, textAlign: 'center' }}>
            Tap to view full details →
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
