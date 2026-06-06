import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { registerForPushNotifications, savePushToken } from '../lib/notifications';

export function useAuth() {
  const { user, isLoading, isAuthenticated, setUser, setLoading, refreshUser, logout } =
    useAuthStore();

  useEffect(() => {
    // Restore existing session on mount
    refreshUser();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await refreshUser();
          // Register push token after login
          const token = await registerForPushNotifications();
          if (token) await savePushToken(session.user.id, token);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return { user, isLoading, isAuthenticated, logout, refreshUser };
}
