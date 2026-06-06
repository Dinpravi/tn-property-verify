import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Linking,
  Share,
  Dimensions,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import PropertyMap from '../../../components/maps/PropertyMap';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useProperty, useSaveProperty } from '../../../hooks/useProperties';
import { useAmenities } from '../../../hooks/useAmenities';
import { useAuthStore } from '../../../stores/authStore';
import { usePropertyStore } from '../../../stores/propertyStore';
import { supabase } from '../../../lib/supabase';
import { Colors, Shadow } from '../../../constants/theme';
import TrustScore from '../../../components/property/TrustScore';
import RERABadge from '../../../components/property/RERABadge';
import FloodAlert from '../../../components/property/FloodAlert';
import AmenitiesList from '../../../components/property/AmenitiesList';
import DocumentViewer from '../../../components/property/DocumentViewer';
import GovtProjects from '../../../components/property/GovtProjects';
import Badge from '../../../components/ui/Badge';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/ui/Button';

const { width } = Dimensions.get('window');
type Tab = 'overview' | 'amenities' | 'documents' | 'zone';

export default function PropertyDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const { savedIds } = usePropertyStore();
  const { mutate: toggleSave } = useSaveProperty();
  const [activePhoto, setActivePhoto] = useState(0);
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const { data: property, isLoading, error } = useProperty(id!);
  const { data: amenities, isLoading: amenitiesLoading } = useAmenities(
    id!,
    property?.latitude ?? 0,
    property?.longitude ?? 0
  );

  const { data: govtProjects } = useQuery({
    queryKey: ['govt_projects', property?.district],
    queryFn: async () => {
      const { data } = await supabase.from('govt_projects').select('*').eq('district', property!.district).limit(5);
      return data ?? [];
    },
    enabled: !!property?.district,
  });

  const isSaved = savedIds.includes(id ?? '');
  const photos = property?.photos ?? [];
  const priceInLakhs = (property?.price ?? 0) / 100000;

  const handleContact = (type: 'broker' | 'promoter') => {
    if (!user) { Alert.alert('Login required', 'Please login to contact.'); return; }
    const person = type === 'broker' ? property?.broker : property?.owner;
    if (person?.id) router.push(`/(buyer)/chat/${person.id}`);
  };

  const handleShare = () => Share.share({ message: `${property?.title}\n📍 ${property?.area}, ${property?.district}\n💰 ₹${priceInLakhs.toFixed(1)}L\n\nTN Property Verify` });
  const handleReport = () => Alert.alert('Report Listing', 'Report this listing as fake?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Report', style: 'destructive', onPress: () => router.push('/(buyer)/complaints') },
  ]);

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  if (error || !property) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ fontSize: 32, marginBottom: 12 }}>😕</Text>
        <Text style={{ fontSize: 16, color: Colors.gray500 }}>Property not found</Text>
        <Button title="Go Back" onPress={() => router.back()} variant="outline" style={{ marginTop: 16 }} />
      </SafeAreaView>
    );
  }

  const TABS: { key: Tab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'amenities', label: 'Amenities' },
    { key: 'documents', label: 'Docs' },
    { key: 'zone', label: 'Zone' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Photo gallery */}
        <View>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}
            onScroll={(e) => setActivePhoto(Math.round(e.nativeEvent.contentOffset.x / width))}
            scrollEventThrottle={16}
          >
            {photos.length > 0 ? photos.map((uri, i) => (
              <Image key={i} source={{ uri }} style={{ width, height: 280 }} resizeMode="cover" />
            )) : (
              <View style={{ width, height: 280, backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 64 }}>🏠</Text>
              </View>
            )}
          </ScrollView>

          <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', top: 16, left: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 20 }}>←</Text>
          </TouchableOpacity>

          <View style={{ position: 'absolute', top: 16, right: 16, flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity onPress={() => toggleSave({ propertyId: id!, save: !isSaved })} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 18 }}>{isSaved ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShare} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 18 }}>↗️</Text>
            </TouchableOpacity>
          </View>

          {photos.length > 1 && (
            <View style={{ position: 'absolute', bottom: 12, width: '100%', flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
              {photos.map((_, i) => <View key={i} style={{ width: i === activePhoto ? 16 : 6, height: 6, borderRadius: 3, backgroundColor: i === activePhoto ? Colors.white : 'rgba(255,255,255,0.5)' }} />)}
            </View>
          )}
        </View>

        <View style={{ padding: 20 }}>
          {/* Price & Trust */}
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 26, fontWeight: '800', color: Colors.gray900 }}>
                ₹{priceInLakhs >= 100 ? `${(priceInLakhs / 100).toFixed(2)} Cr` : `${priceInLakhs.toFixed(1)} L`}
              </Text>
              {property.price_per_sqft && <Text style={{ fontSize: 13, color: Colors.gray500, marginTop: 2 }}>₹{property.price_per_sqft.toLocaleString()} / sq.ft</Text>}
            </View>
            <TrustScore score={property.trust_score} large />
          </View>

          <Text style={{ fontSize: 18, fontWeight: '700', color: Colors.gray900, marginBottom: 4 }}>{property.title}</Text>
          <Text style={{ fontSize: 14, color: Colors.gray500, marginBottom: 14 }}>📍 {property.address}</Text>

          {/* Stats */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {property.area_sqft && <View style={{ backgroundColor: Colors.gray100, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}><Text style={{ fontSize: 12, fontWeight: '700', color: Colors.gray700 }}>📐 {property.area_sqft.toLocaleString()} sq.ft</Text></View>}
            <View style={{ backgroundColor: Colors.gray100, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}><Text style={{ fontSize: 12, fontWeight: '700', color: Colors.gray700 }}>🏷️ {property.type.toUpperCase()}</Text></View>
            <View style={{ backgroundColor: Colors.gray100, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}><Text style={{ fontSize: 12, fontWeight: '700', color: Colors.gray700 }}>👁️ {property.views} views</Text></View>
          </View>

          {/* Badges */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {property.rera_verified && <Badge label="✓ RERA" variant="success" />}
            {property.patta_verified && <Badge label="✓ Patta" variant="success" />}
            {property.ec_verified && <Badge label="✓ EC" variant="success" />}
          </View>

          {/* Tabs */}
          <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.gray100, marginBottom: 20 }}>
            {TABS.map((tab) => (
              <TouchableOpacity key={tab.key} onPress={() => setActiveTab(tab.key)} style={{ flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: activeTab === tab.key ? Colors.primary : 'transparent' }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: activeTab === tab.key ? Colors.primary : Colors.gray400 }}>{tab.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab content */}
          {activeTab === 'overview' && (
            <View style={{ gap: 20 }}>
              <View>
                <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 8 }}>About</Text>
                <Text style={{ fontSize: 14, color: Colors.gray600, lineHeight: 22 }}>{property.description || 'No description provided.'}</Text>
              </View>
              <View>
                <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 8 }}>RERA Status</Text>
                <RERABadge reraNumber={property.rera_number} verified={property.rera_verified} />
              </View>
              {property.owner && (
                <View style={{ backgroundColor: Colors.gray50, borderRadius: 14, padding: 14 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.gray500, marginBottom: 10 }}>{property.owner.role === 'promoter' ? 'PROMOTER' : 'LISTED BY'}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Avatar uri={property.owner.profile_photo} name={property.owner.name} size={48} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray900 }}>{property.owner.name}</Text>
                      {property.owner.verified && <Badge label="✓ Verified" variant="success" style={{ marginTop: 4 }} />}
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {activeTab === 'amenities' && (
            <View>
              {/* Satellite map with amenity markers */}
              {property.latitude && property.longitude && (
                <View style={{ marginBottom: 20 }}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 10 }}>
                    🛰️ Satellite View
                  </Text>
                  <PropertyMap
                    latitude={property.latitude}
                    longitude={property.longitude}
                    title={property.title}
                    address={property.address}
                    amenities={amenities ?? []}
                    height={260}
                  />
                </View>
              )}
              <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>Nearby Amenities</Text>
              <AmenitiesList amenities={amenities ?? []} loading={amenitiesLoading} />
              {(govtProjects ?? []).length > 0 && (
                <View style={{ marginTop: 20 }}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>🏛️ Government Projects Nearby</Text>
                  <GovtProjects projects={govtProjects ?? []} />
                </View>
              )}
            </View>
          )}

          {activeTab === 'documents' && (
            <View>
              <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>Property Documents</Text>
              <DocumentViewer documents={property.documents ?? []} />
            </View>
          )}

          {activeTab === 'zone' && (
            <View>
              <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.gray800, marginBottom: 12 }}>Flood & Land Use Zone</Text>
              <FloodAlert floodZone={property.flood_zone} landUseZone={property.land_use_zone} />
            </View>
          )}

          <TouchableOpacity onPress={handleReport} style={{ marginTop: 24, alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ fontSize: 13, color: Colors.danger }}>🚩 Report this listing</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Contact bar */}
      <View style={[{ padding: 16, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.gray100, flexDirection: 'row', gap: 12 }, Shadow.lg]}>
        {property.broker && <Button title="💬 Broker" onPress={() => handleContact('broker')} variant="outline" style={{ flex: 1 }} />}
        <Button title={property.broker ? '📞 Promoter' : '💬 Contact Promoter'} onPress={() => handleContact('promoter')} style={{ flex: 1 }} />
      </View>
    </SafeAreaView>
  );
}
