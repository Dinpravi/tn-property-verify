import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Property, FilterState } from '../types';
import { usePropertyStore } from '../stores/propertyStore';
import { useUser } from '../stores/authStore';

export function useProperties(filters?: FilterState) {
  return useQuery({
    queryKey: ['properties', filters],
    queryFn: async () => {
      let query = supabase
        .from('properties')
        .select(`*, owner:users!owner_id(id, name, profile_photo, verified, role)`)
        .eq('status', 'active');

      if (filters?.type) query = query.eq('type', filters.type);
      if (filters?.district) query = query.eq('district', filters.district);
      if (filters?.min_price) query = query.gte('price', filters.min_price);
      if (filters?.max_price) query = query.lte('price', filters.max_price);
      if (filters?.verified_only) query = query.eq('rera_verified', true);

      if (filters?.sort_by === 'price_asc') query = query.order('price', { ascending: true });
      else if (filters?.sort_by === 'price_desc') query = query.order('price', { ascending: false });
      else query = query.order('created_at', { ascending: false });

      const { data, error } = await query.limit(50);
      if (error) throw error;
      return data as Property[];
    },
    staleTime: 2 * 60 * 1000, // 2 min
  });
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('properties')
        .select(`
          *,
          owner:users!owner_id(id, name, profile_photo, verified, role, phone),
          broker:users!broker_id(id, name, profile_photo, verified, role, phone),
          documents(*),
          amenities_cache(*)
        `)
        .eq('id', id)
        .single();
      if (error) throw error;

      // Increment view count (fire and forget)
      supabase.rpc('increment_property_views', { property_id: id }).then(() => {});

      return data as Property;
    },
    enabled: !!id,
  });
}

export function useSaveProperty() {
  const queryClient = useQueryClient();
  const user = useUser();
  const { addSaved, removeSaved } = usePropertyStore();

  return useMutation({
    mutationFn: async ({ propertyId, save }: { propertyId: string; save: boolean }) => {
      if (!user) throw new Error('Not authenticated');
      if (save) {
        await supabase.from('saved_properties').insert({ user_id: user.id, property_id: propertyId });
        addSaved(propertyId);
      } else {
        await supabase
          .from('saved_properties')
          .delete()
          .eq('user_id', user.id)
          .eq('property_id', propertyId);
        removeSaved(propertyId);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['saved_properties'] }),
  });
}

export function useSavedProperties() {
  const user = useUser();
  const { setSavedIds } = usePropertyStore();

  return useQuery({
    queryKey: ['saved_properties', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('saved_properties')
        .select('property_id, properties(*)')
        .eq('user_id', user.id);
      if (error) throw error;
      const ids = (data ?? []).map((r: any) => r.property_id);
      setSavedIds(ids);
      return (data ?? []).map((r: any) => r.properties) as Property[];
    },
    enabled: !!user,
  });
}

export function useFeaturedProperties() {
  return useQuery({
    queryKey: ['featured_properties'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('properties')
        .select('*, owner:users!owner_id(id, name, profile_photo, verified)')
        .eq('featured', true)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(10);
      if (error) throw error;
      return data as Property[];
    },
    staleTime: 5 * 60 * 1000,
  });
}
