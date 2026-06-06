import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { Colors } from '../constants/theme';

export default function Index() {
  const { isLoading, isAuthenticated, user } = useAuthStore();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.white }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/splash" />;
  }

  // Redirect to role-specific home
  switch (user?.role) {
    case 'buyer':
      return <Redirect href="/(buyer)/home" />;
    case 'broker':
      return <Redirect href="/(broker)/home" />;
    case 'promoter':
      return <Redirect href="/(promoter)/home" />;
    case 'admin':
      return <Redirect href="/(admin)/dashboard" />;
    default:
      return <Redirect href="/(auth)/splash" />;
  }
}
