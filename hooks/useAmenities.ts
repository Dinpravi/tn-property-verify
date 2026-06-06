import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { fetchNearbyPlaces } from '../lib/maps';
import { AmenityCache, AmenityType } from '../types';

const AMENITY_TYPES: AmenityType[] = [
  'school',
  'hospital',
  'railway_station',
  'bus_stand',
  'airport',
];

export function useAmenities(
  propertyId: string,
  latitude: number,
  longitude: number
) {
  return useQuery({
    queryKey: ['amenities', propertyId],
    queryFn: async () => {
      // Check cached amenities (valid for 7 days)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { data: cached } = await supabase
        .from('amenities_cache')
        .select('*')
        .eq('property_id', propertyId)
        .gte('fetched_at', sevenDaysAgo);

      if (cached && cached.length > 0) return cached as AmenityCache[];

      // Fetch fresh from Google Places
      const results: AmenityCache[] = [];
      await Promise.allSettled(
        AMENITY_TYPES.map(async (type) => {
          const places = await fetchNearbyPlaces(latitude, longitude, type);
          if (places.length === 0) return;
          const nearest = places[0];
          results.push({
            id: '',
            property_id: propertyId,
            type,
            name: nearest.name,
            distance_km: Math.round(nearest.distance_km * 10) / 10,
            rating: nearest.rating,
            place_id: nearest.place_id,
            fetched_at: new Date().toISOString(),
          });
        })
      );

      // Cache in Supabase
      if (results.length > 0) {
        await supabase.from('amenities_cache').upsert(
          results.map(({ id: _id, ...r }) => r),
          { onConflict: 'property_id,type' }
        );
      }

      return results;
    },
    enabled: !!propertyId && !!latitude && !!longitude,
    staleTime: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}
