import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Shadow } from '../../constants/theme';
import { useProperties } from '../../hooks/useProperties';
import { FilterState, PropertyType } from '../../types';
import { TN_DISTRICTS } from '../../constants/districts';
import PropertyCard from '../../components/property/PropertyCard';
import { useTranslation } from '../../hooks/useTranslation';

const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price ↑', value: 'price_asc' },
  { label: 'Price ↓', value: 'price_desc' },
];

const TYPE_OPTIONS: { label: string; value: PropertyType | '' }[] = [
  { label: 'All', value: '' },
  { label: 'Plot', value: 'plot' },
  { label: 'Flat', value: 'flat' },
  { label: 'House', value: 'house' },
  { label: 'Villa', value: 'villa' },
  { label: 'Commercial', value: 'commercial' },
];

export default function Search() {
  const params = useLocalSearchParams<{ district?: string; type?: string; featured?: string }>();
  const { t } = useTranslation();

  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    district: params.district,
    type: params.type as PropertyType | undefined,
    sort_by: 'newest',
  });

  // Update filters when params change (e.g. navigating from home screen)
  React.useEffect(() => {
    setFilters({
      district: params.district,
      type: params.type as PropertyType | undefined,
      sort_by: 'newest',
    });
    // Also clear search query on fresh navigation
    if (params.district || params.type) setQuery('');
  }, [params.district, params.type, params.featured]);

  const { data: properties, isLoading } = useProperties(filters);

  const filtered = (properties ?? []).filter((p) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.area.toLowerCase().includes(q) ||
      p.district.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q)
    );
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      {/* Search bar */}
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 22, color: Colors.gray600 }}>←</Text>
          </TouchableOpacity>
          <View style={[{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: Colors.gray50,
            borderRadius: 12,
            paddingHorizontal: 12,
            height: 44,
            gap: 8,
          }]}>
            <Text style={{ fontSize: 16 }}>🔍</Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('searchProperties')}
              placeholderTextColor={Colors.gray400}
              style={{ flex: 1, fontSize: 15, color: Colors.gray900 }}
              autoFocus
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Text style={{ fontSize: 16, color: Colors.gray400 }}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            onPress={() => setShowFilters(!showFilters)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: showFilters ? Colors.primary : Colors.gray100,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 18 }}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters panel */}
      {showFilters && (
        <View style={{ backgroundColor: Colors.gray50, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}>
          {/* Type filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginBottom: 10 }}>
            {TYPE_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setFilters((f) => ({ ...f, type: opt.value as PropertyType | undefined }))}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  borderRadius: 20,
                  backgroundColor: filters.type === opt.value || (!filters.type && opt.value === '')
                    ? Colors.primary
                    : Colors.white,
                  borderWidth: 1,
                  borderColor: Colors.gray200,
                }}
              >
                <Text style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: filters.type === opt.value || (!filters.type && opt.value === '')
                    ? Colors.white
                    : Colors.gray600,
                }}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Sort */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginBottom: 10 }}>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setFilters((f) => ({ ...f, sort_by: opt.value as FilterState['sort_by'] }))}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  borderRadius: 20,
                  backgroundColor: filters.sort_by === opt.value ? Colors.espresso : Colors.white,
                  borderWidth: 1,
                  borderColor: Colors.gray200,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '600', color: filters.sort_by === opt.value ? Colors.white : Colors.gray600 }}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Verified only toggle */}
          <View style={{ paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity
              onPress={() => setFilters((f) => ({ ...f, verified_only: !f.verified_only }))}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: filters.verified_only ? Colors.primaryBg : Colors.white,
                borderWidth: 1,
                borderColor: filters.verified_only ? Colors.primary : Colors.gray200,
                borderRadius: 20,
                paddingHorizontal: 14,
                paddingVertical: 7,
                gap: 6,
              }}
            >
              <Text style={{ fontSize: 13 }}>✅</Text>
              <Text style={{ fontSize: 13, fontWeight: '600', color: filters.verified_only ? Colors.primaryDark : Colors.gray600 }}>
                Verified Only
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setFilters({ sort_by: 'newest' })}
              style={{ paddingHorizontal: 12, paddingVertical: 7 }}
            >
              <Text style={{ fontSize: 13, color: Colors.gray400 }}>Clear filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Results */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 16 }}
        ListHeaderComponent={
          !isLoading ? (
            <Text style={{ fontSize: 13, color: Colors.gray500, marginBottom: 4 }}>
              {filtered.length} {filtered.length === 1 ? 'property' : 'properties'} found
            </Text>
          ) : null
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            {isLoading ? (
              <Text style={{ color: Colors.gray400 }}>{t('loading')}</Text>
            ) : (
              <>
                <Text style={{ fontSize: 40, marginBottom: 12 }}>🏚️</Text>
                <Text style={{ fontSize: 16, color: Colors.gray500 }}>{t('noResults')}</Text>
                <Text style={{ fontSize: 13, color: Colors.gray400, marginTop: 4 }}>
                  Try changing your filters
                </Text>
              </>
            )}
          </View>
        }
        renderItem={({ item }) => <PropertyCard property={item} />}
      />
    </SafeAreaView>
  );
}
