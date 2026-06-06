import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../stores/authStore';
import { Colors, Shadow } from '../../constants/theme';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import LanguageToggle from '../../components/ui/LanguageToggle';

export default function PromoterProfile() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => {
        await logout();
        router.replace('/(auth)/splash');
      }},
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScrollView>
        <View style={[{ margin: 16, backgroundColor: Colors.white, borderRadius: 16, padding: 20, alignItems: 'center' }, Shadow.sm]}>
          <Avatar uri={user?.profile_photo} name={user?.name} size={80} />
          <Text style={{ fontSize: 20, fontWeight: '700', color: Colors.gray900, marginTop: 12 }}>{user?.name}</Text>
          <Text style={{ fontSize: 14, color: Colors.gray500, marginTop: 2 }}>{user?.phone}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Badge label="Promoter" variant="info" />
            {user?.verified && <Badge label="✓ RERA Verified" variant="success" />}
          </View>
        </View>
        <View style={[{ margin: 16, marginTop: 0, backgroundColor: Colors.white, borderRadius: 16, padding: 16 }, Shadow.sm]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 15, fontWeight: '600', color: Colors.gray700 }}>🌐 Language / மொழி</Text>
            <LanguageToggle />
          </View>
        </View>
        <View style={[{ margin: 16, marginTop: 0, backgroundColor: Colors.white, borderRadius: 16, overflow: 'hidden' }, Shadow.sm]}>
          <TouchableOpacity
            onPress={() => router.push('/(promoter)/documents')}
            style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}
          >
            <Text style={{ fontSize: 20, marginRight: 14 }}>📄</Text>
            <Text style={{ flex: 1, fontSize: 15, color: Colors.gray800, fontWeight: '500' }}>Upload Documents</Text>
            <Text style={{ color: Colors.gray400, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/(promoter)/reviews')}
            style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}
          >
            <Text style={{ fontSize: 20, marginRight: 14 }}>⭐</Text>
            <Text style={{ flex: 1, fontSize: 15, color: Colors.gray800, fontWeight: '500' }}>Reviews Received</Text>
            <Text style={{ color: Colors.gray400, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/(promoter)/subscription')}
            style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.gray100 }}
          >
            <Text style={{ fontSize: 20, marginRight: 14 }}>💳</Text>
            <Text style={{ flex: 1, fontSize: 15, color: Colors.gray800, fontWeight: '500' }}>Subscription & Billing</Text>
            <Text style={{ color: Colors.gray400, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleLogout}
            style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}
          >
            <Text style={{ fontSize: 20, marginRight: 14 }}>🚪</Text>
            <Text style={{ fontSize: 15, color: Colors.danger, fontWeight: '600' }}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
