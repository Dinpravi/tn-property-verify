import { useEffect } from 'react';
import { View, Text, Image } from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../../constants/theme';
import { useAuthStore } from '../../stores/authStore';

export default function Splash() {
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated && user) {
        // Already logged in — go to role home
        switch (user.role) {
          case 'buyer':    router.replace('/(buyer)/home'); break;
          case 'broker':   router.replace('/(broker)/home'); break;
          case 'promoter': router.replace('/(promoter)/home'); break;
          case 'admin':    router.replace('/(admin)/dashboard'); break;
        }
      } else {
        router.replace('/(auth)/onboarding');
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Logo mark */}
      <View
        style={{
          width: 96,
          height: 96,
          borderRadius: 28,
          backgroundColor: Colors.white,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 24,
        }}
      >
        <Text style={{ fontSize: 48 }}>🏠</Text>
      </View>

      <Text
        style={{
          fontSize: 28,
          fontWeight: '800',
          color: Colors.white,
          letterSpacing: -0.5,
        }}
      >
        TN Property Verify
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: 'rgba(255,255,255,0.8)',
          marginTop: 8,
          letterSpacing: 0.5,
        }}
      >
        தமிழ்நாடு சொத்து சரிபார்
      </Text>

      {/* Tagline */}
      <View
        style={{
          position: 'absolute',
          bottom: 60,
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
          Verify Before You Buy
        </Text>
        <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
          வாங்குவதற்கு முன் சரிபார்க்கவும்
        </Text>
      </View>
    </View>
  );
}
