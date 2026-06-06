import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  FlatList,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Shadow } from '../../constants/theme';
import { useAuthStore } from '../../stores/authStore';
import { useFeaturedProperties, useProperties } from '../../hooks/useProperties';
import { useTranslation } from '../../hooks/useTranslation';
import PropertyCard from '../../components/property/PropertyCard';
import { TN_DISTRICTS } from '../../constants/districts';

const QUICK_FILTERS = [
  { label: 'All', value: '' },
  { label: 'Plot', value: 'plot' },
  { label: 'Flat', value: 'flat' },
  { label: 'House', value: 'house' },
  { label: 'Villa', value: 'villa' },
];

export default function BuyerHome() {
  const { user } = useAuthStore();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  const { data: featured, isLoading: featuredLoading, refetch: refetchFeatured } = useFeaturedProperties();
  const { data: recent, isLoading: recentLoading, refetch: refetchRecent } = useProperties(
    activeFilter ? { type: activeFilter as any } : undefined
  );

  const refreshing = featuredLoading || recentLoading;
  const onRefresh = () => { refetchFeatured(); refetchRecent(); };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ fontSize: 13, color: Colors.gray500 }}>
                {greeting()}, {user?.language === 'ta' ? 'வணக்கம்' : 'Welcome back'} 👋
              </Text>
              <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900 }}>
                {user?.name?.split(' ')[0] ?? 'There'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/(buyer)/profile')}
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: Colors.primaryLight,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 20 }}>👤</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search bar */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <TouchableOpacity
            onPress={() => router.push('/(buyer)/search')}
            activeOpacity={0.8}
            style={[{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: Colors.white,
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              gap: 10,
            }, Shadow.sm]}
          >
            <Text style={{ fontSize: 18 }}>🔍</Text>
            <Text style={{ flex: 1, fontSize: 15, color: Colors.gray400 }}>
              {t('searchProperties')}
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/(buyer)/map')}
              style={{
                backgroundColor: Colors.primaryLight,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 8,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.primaryDark }}>🗺 Map</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>

        {/* Quick Verify CTA */}
        <TouchableOpacity
          onPress={() => router.push('/(buyer)/verify')}
          style={[{
            marginHorizontal: 20,
            marginBottom: 20,
            borderRadius: 16,
            padding: 18,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: Colors.primary,
          }, Shadow.md]}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: Colors.white }}>
              🔍 Verify Any Property
            </Text>
            <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 3 }}>
              Enter survey no. or address to check flood zone, RERA & nearby amenities
            </Text>
          </View>
          <Text style={{ fontSize: 28, marginLeft: 12 }}>→</Text>
        </TouchableOpacity>

        {/* District quick-picks */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.gray800, paddingHorizontal: 20, marginBottom: 12 }}>
            Popular Districts
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
            {['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli', 'Vellore'].map((d) => (
              <TouchableOpacity
                key={d}
                onPress={() => router.push({ pathname: '/(buyer)/search', params: { district: d } })}
                style={[{
                  backgroundColor: Colors.white,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 12,
                }, Shadow.sm]}
              >
                <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.gray700 }}>🏙️ {d}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Type filter chips */}
        <View style={{ marginBottom: 16 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
            {QUICK_FILTERS.map((f) => (
              <TouchableOpacity
                key={f.value}
                onPress={() => {
                  setActiveFilter(f.value);
                  if (f.value) {
                    router.push({ pathname: '/(buyer)/search', params: { type: f.value } });
                  }
                }}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: activeFilter === f.value ? Colors.primary : Colors.white,
                  borderWidth: 1,
                  borderColor: activeFilter === f.value ? Colors.primary : Colors.gray200,
                }}
              >
                <Text style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: activeFilter === f.value ? Colors.white : Colors.gray600,
                }}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured section */}
        {(featured ?? []).length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.gray800 }}>
                ⭐ {t('featuredProperties')}
              </Text>
              <TouchableOpacity onPress={() => router.push({ pathname: '/(buyer)/search', params: { featured: '1' } })}>
                <Text style={{ fontSize: 13, color: Colors.primary, fontWeight: '600' }}>{t('viewAll')}</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
              {(featured ?? []).map((p) => (
                <PropertyCard key={p.id} property={p} style={{ width: 280 }} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Recent listings */}
        <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.gray800 }}>
              🏘️ {t('recentlyAdded')}
            </Text>
            <TouchableOpacity onPress={() => router.push('/(buyer)/search')}>
              <Text style={{ fontSize: 13, color: Colors.primary, fontWeight: '600' }}>{t('viewAll')}</Text>
            </TouchableOpacity>
          </View>

          {recentLoading ? (
            <View style={{ alignItems: 'center', paddingVertical: 40 }}>
              <Text style={{ color: Colors.gray400 }}>{t('loading')}</Text>
            </View>
          ) : (recent ?? []).length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: 40, backgroundColor: Colors.white, borderRadius: 16 }}>
              <Text style={{ fontSize: 32, marginBottom: 8 }}>🏠</Text>
              <Text style={{ color: Colors.gray400, fontSize: 15 }}>No properties yet</Text>
              <Text style={{ color: Colors.gray400, fontSize: 13, marginTop: 4 }}>Check back soon!</Text>
            </View>
          ) : (
            <View style={{ gap: 16 }}>
              {(recent ?? []).slice(0, 6).map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
