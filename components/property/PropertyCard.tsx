import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { router } from 'expo-router';
import { Property } from '../../types';
import { Colors, Shadow } from '../../constants/theme';
import Badge from '../ui/Badge';
import { usePropertyStore } from '../../stores/propertyStore';
import { useSaveProperty } from '../../hooks/useProperties';

interface PropertyCardProps {
  property: Property;
  style?: ViewStyle;
  compact?: boolean;
}

function TrustDot({ score }: { score: number }) {
  const color =
    score >= 7 ? Colors.success : score >= 4 ? Colors.warning : Colors.danger;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <Text style={{ fontSize: 12, fontWeight: '700', color }}>{score.toFixed(1)}</Text>
    </View>
  );
}

export default function PropertyCard({ property, style, compact = false }: PropertyCardProps) {
  const { savedIds } = usePropertyStore();
  const isSaved = savedIds.includes(property.id);
  const { mutate: toggleSave } = useSaveProperty();

  const photo = property.photos?.[0];
  const priceInLakhs = property.price / 100000;

  return (
    <TouchableOpacity
      onPress={() => router.push(`/(buyer)/property/${property.id}`)}
      activeOpacity={0.92}
      style={[
        {
          backgroundColor: Colors.white,
          borderRadius: 16,
          overflow: 'hidden',
          ...Shadow.md,
        },
        style,
      ]}
    >
      {/* Photo */}
      <View style={{ height: compact ? 140 : 180, backgroundColor: Colors.gray100 }}>
        {photo ? (
          <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 40 }}>🏠</Text>
          </View>
        )}

        {/* Save button */}
        <TouchableOpacity
          onPress={() => toggleSave({ propertyId: property.id, save: !isSaved })}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: 'rgba(255,255,255,0.9)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 17 }}>{isSaved ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>

        {/* Featured badge */}
        {property.featured && (
          <View
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              backgroundColor: Colors.warning,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: '700', color: Colors.white }}>⭐ FEATURED</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={{ padding: 14 }}>
        {/* Price row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: Colors.gray900 }}>
            ₹{priceInLakhs >= 100 ? `${(priceInLakhs / 100).toFixed(1)} Cr` : `${priceInLakhs.toFixed(1)} L`}
          </Text>
          <TrustDot score={property.trust_score} />
        </View>

        {/* Title */}
        <Text style={{ fontSize: 15, fontWeight: '600', color: Colors.gray800, marginBottom: 4 }} numberOfLines={1}>
          {property.title}
        </Text>

        {/* Location */}
        <Text style={{ fontSize: 13, color: Colors.gray500, marginBottom: 10 }} numberOfLines={1}>
          📍 {property.area}, {property.district}
        </Text>

        {/* Stats row */}
        <View style={{ flexDirection: 'row', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
          {property.area_sqft && (
            <View style={{ backgroundColor: Colors.gray100, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
              <Text style={{ fontSize: 11, color: Colors.gray600, fontWeight: '600' }}>
                {property.area_sqft.toLocaleString()} sq.ft
              </Text>
            </View>
          )}
          {property.price_per_sqft && (
            <View style={{ backgroundColor: Colors.gray100, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
              <Text style={{ fontSize: 11, color: Colors.gray600, fontWeight: '600' }}>
                ₹{property.price_per_sqft.toLocaleString()}/sq.ft
              </Text>
            </View>
          )}
          <View style={{ backgroundColor: Colors.gray100, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
            <Text style={{ fontSize: 11, color: Colors.gray600, fontWeight: '600' }}>
              {property.type.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Verified badges */}
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          {property.rera_verified && <Badge label="RERA ✓" variant="success" />}
          {property.patta_verified && <Badge label="Patta ✓" variant="success" />}
          {property.ec_verified && <Badge label="EC ✓" variant="success" />}
          {!property.rera_verified && !property.patta_verified && !property.ec_verified && (
            <Badge label="Unverified" variant="warning" />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}
