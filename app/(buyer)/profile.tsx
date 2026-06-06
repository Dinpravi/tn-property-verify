import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../stores/authStore';
import { Colors, Shadow } from '../../constants/theme';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import LanguageToggle from '../../components/ui/LanguageToggle';
import { useTranslation } from '../../hooks/useTranslation';

interface MenuItemProps {
  emoji: string;
  label: string;
  onPress: () => void;
  badge?: string;
}

function MenuItem({ emoji, label, onPress, badge }: MenuItemProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.gray100,
      }}
    >
      <Text style={{ fontSize: 20, marginRight: 14 }}>{emoji}</Text>
      <Text style={{ flex: 1, fontSize: 15, color: Colors.gray800, fontWeight: '500' }}>{label}</Text>
      {badge && <Badge label={badge} variant="success" style={{ marginRight: 8 }} />}
      <Text style={{ color: Colors.gray400, fontSize: 18 }}>›</Text>
    </TouchableOpacity>
  );
}

export default function BuyerProfile() {
  const { user, logout } = useAuthStore();
  const { t } = useTranslation();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => {
        await logout();
        router.replace('/(auth)/splash');
      }},
    ]);
  };

  const plan = user?.subscription_plan ?? 'free';
  const isPremium = plan === 'buyer_premium';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.gray50 }}>
      <ScrollView>
        {/* Header */}
        <View
          style={[{
            margin: 16,
            backgroundColor: Colors.white,
            borderRadius: 16,
            padding: 20,
            alignItems: 'center',
          }, Shadow.sm]}
        >
          <Avatar uri={user?.profile_photo} name={user?.name} size={80} />
          <Text style={{ fontSize: 20, fontWeight: '700', color: Colors.gray900, marginTop: 12 }}>
            {user?.name || 'User'}
          </Text>
          <Text style={{ fontSize: 14, color: Colors.gray500, marginTop: 2 }}>
            {user?.phone}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Badge
              label={isPremium ? '⭐ Premium' : '🆓 Free Plan'}
              variant={isPremium ? 'success' : 'neutral'}
            />
            {user?.verified && <Badge label="✓ Verified" variant="success" />}
          </View>

          {!isPremium && (
            <TouchableOpacity
              onPress={() => router.push('/(buyer)/subscription')}
              style={{
                marginTop: 14,
                backgroundColor: Colors.primary,
                paddingHorizontal: 20,
                paddingVertical: 10,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: Colors.white, fontWeight: '700', fontSize: 13 }}>
                ⭐ Upgrade to Premium — ₹499/mo
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Language Toggle */}
        <View style={[{ margin: 16, marginTop: 0, backgroundColor: Colors.white, borderRadius: 16, padding: 16 }, Shadow.sm]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 15, fontWeight: '600', color: Colors.gray700 }}>
              🌐 Language / மொழி
            </Text>
            <LanguageToggle />
          </View>
        </View>

        {/* Menu */}
        <View style={[{ margin: 16, marginTop: 0, backgroundColor: Colors.white, borderRadius: 16, overflow: 'hidden' }, Shadow.sm]}>
          <MenuItem emoji="❤️" label="Saved Properties" onPress={() => router.push('/(buyer)/saved')} />
          <MenuItem emoji="🔔" label="My Alerts" onPress={() => router.push('/(buyer)/alerts')} />
          <MenuItem emoji="💬" label="Messages" onPress={() => router.push('/(buyer)/chat/index')} />
          <MenuItem emoji="⚠️" label="My Complaints" onPress={() => router.push('/(buyer)/complaints')} />
          <MenuItem emoji="📊" label="Compare Properties" onPress={() => router.push('/(buyer)/compare')} />
          <MenuItem emoji="💳" label="Subscription & Billing" onPress={() => router.push('/(buyer)/subscription')} badge={isPremium ? undefined : 'Upgrade'} />
        </View>

        {/* Logout */}
        <View style={[{ margin: 16, marginTop: 0, backgroundColor: Colors.white, borderRadius: 16, overflow: 'hidden' }, Shadow.sm]}>
          <MenuItem emoji="🚪" label={t('logout')} onPress={handleLogout} />
        </View>

        <Text style={{ textAlign: 'center', color: Colors.gray400, fontSize: 12, marginBottom: 24 }}>
          TN Property Verify v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
