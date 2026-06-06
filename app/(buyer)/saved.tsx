import React from 'react';
import { View, Text, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/theme';
import { useSavedProperties } from '../../hooks/useProperties';
import PropertyCard from '../../components/property/PropertyCard';
import { useTranslation } from '../../hooks/useTranslation';

export default function Saved() {
  const { t } = useTranslation();
  const { data: saved, isLoading, refetch } = useSavedProperties();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <FlatList
        data={saved ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 16 }}
        onRefresh={refetch}
        refreshing={isLoading}
        ListHeaderComponent={
          <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.gray900, marginBottom: 4 }}>
            ❤️ Saved Properties
          </Text>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            {isLoading ? (
              <Text style={{ color: Colors.gray400 }}>{t('loading')}</Text>
            ) : (
              <>
                <Text style={{ fontSize: 48, marginBottom: 12 }}>🤍</Text>
                <Text style={{ fontSize: 16, color: Colors.gray500, fontWeight: '600' }}>
                  No saved properties
                </Text>
                <Text style={{ fontSize: 13, color: Colors.gray400, marginTop: 4 }}>
                  Tap the heart icon on any property to save it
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
