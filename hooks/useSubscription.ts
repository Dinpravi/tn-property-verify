import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Subscription } from '../types';
import { useUser } from '../stores/authStore';

export function useSubscription() {
  const user = useUser();

  return useQuery({
    queryKey: ['subscription', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as Subscription | null;
    },
    enabled: !!user,
  });
}

export function useIsSubscribed(): boolean {
  const { data: subscription } = useSubscription();
  if (!subscription) return false;
  return new Date(subscription.end_date) > new Date();
}
