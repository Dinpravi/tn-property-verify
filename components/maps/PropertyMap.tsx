import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, MapType } from 'react-native-maps';
import { Colors, Shadow } from '../../constants/theme';
import { AmenityCache } from '../../types';
import AmenitiesMarkers from './AmenitiesMarkers';
import SatelliteToggle from './SatelliteToggle';

interface PropertyMapProps {
  latitude: number;
  longitude: number;
  title?: string;
  address?: string;
  amenities?: AmenityCache[];
  showAmenities?: boolean;
  style?: ViewStyle;
  height?: number;
}

export default function PropertyMap({
  latitude,
  longitude,
  title,
  address,
  amenities = [],
  showAmenities = true,
  style,
  height = 300,
}: PropertyMapProps) {
  const [mapType, setMapType] = useState<MapType>('satellite');
  const [isLoading, setIsLoading] = useState(true);
  const [showAmenitiesMarkers, setShowAmenitiesMarkers] = useState(true);
  const mapRef = useRef<MapView>(null);

  const region = {
    latitude,
    longitude,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  return (
    <View style={[{ height, borderRadius: 16, overflow: 'hidden' }, style]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        initialRegion={region}
        mapType={mapType}
        showsUserLocation
        showsCompass
        showsScale
        onMapReady={() => setIsLoading(false)}
      >
        {/* Property marker */}
        <Marker
          coordinate={{ latitude, longitude }}
          title={title ?? 'Property'}
          description={address}
        >
          <View
            style={[{
              backgroundColor: Colors.primary,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 20,
              borderWidth: 2,
              borderColor: Colors.white,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
            }, Shadow.md]}
          >
            <Text style={{ fontSize: 14 }}>🏠</Text>
            <Text style={{ fontSize: 11, fontWeight: '800', color: Colors.white }}>
              Property
            </Text>
          </View>
        </Marker>

        {/* Amenity markers */}
        {showAmenities && showAmenitiesMarkers && amenities.length > 0 && (
          <AmenitiesMarkers
            amenities={amenities}
            propertyLat={latitude}
            propertyLng={longitude}
          />
        )}
      </MapView>

      {/* Loading overlay */}
      {isLoading && (
        <View style={[StyleSheet.absoluteFillObject, {
          backgroundColor: Colors.gray100,
          alignItems: 'center',
          justifyContent: 'center',
        }]}>
          <ActivityIndicator color={Colors.primary} size="large" />
          <Text style={{ fontSize: 12, color: Colors.gray500, marginTop: 8 }}>
            Loading map...
          </Text>
        </View>
      )}

      {/* Controls */}
      {!isLoading && (
        <View style={{ position: 'absolute', top: 12, right: 12, gap: 8 }}>
          <SatelliteToggle
            isSatellite={mapType === 'satellite'}
            onToggle={() => setMapType(prev => prev === 'satellite' ? 'standard' : 'satellite')}
          />
          {showAmenities && amenities.length > 0 && (
            <TouchableOpacity
              onPress={() => setShowAmenitiesMarkers(prev => !prev)}
              style={[{
                backgroundColor: showAmenitiesMarkers ? Colors.primary : Colors.white,
                paddingHorizontal: 10,
                paddingVertical: 7,
                borderRadius: 16,
              }, Shadow.sm]}
            >
              <Text style={{
                fontSize: 11,
                fontWeight: '700',
                color: showAmenitiesMarkers ? Colors.white : Colors.gray600,
              }}>
                📍 Nearby
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Center on property button */}
      {!isLoading && (
        <TouchableOpacity
          onPress={() => mapRef.current?.animateToRegion(region, 500)}
          style={[{
            position: 'absolute',
            bottom: 12,
            right: 12,
            backgroundColor: Colors.white,
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
          }, Shadow.md]}
        >
          <Text style={{ fontSize: 18 }}>🎯</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
