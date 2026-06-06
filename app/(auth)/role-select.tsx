import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { Colors, Shadow } from '../../constants/theme';
import { UserRole } from '../../types';
import Button from '../../components/ui/Button';

const ROLES: { role: UserRole; emoji: string; title: string; titleTa: string; desc: string }[] = [
  {
    role: 'buyer',
    emoji: '🏡',
    title: 'Buyer',
    titleTa: 'வாங்குபவர்',
    desc: 'Search, verify properties and find your dream home',
  },
  {
    role: 'broker',
    emoji: '🤝',
    title: 'Broker / Agent',
    titleTa: 'தரகர் / முகவர்',
    desc: 'List properties and manage buyer leads',
  },
  {
    role: 'promoter',
    emoji: '🏗️',
    title: 'Promoter / Developer',
    titleTa: 'ஊக்குவிப்பாளர்',
    desc: 'List your projects and connect with buyers',
  },
];

export default function RoleSelect() {
  const [selected, setSelected] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);

  const proceed = async () => {
    if (!selected) {
      Alert.alert('Select a role', 'Please choose how you want to use the app.');
      return;
    }
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      await supabase
        .from('users')
        .update({ role: selected })
        .eq('id', user.id);

      router.replace({ pathname: '/(auth)/profile-setup', params: { role: selected } });
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <View style={{ flex: 1, paddingHorizontal: 28, paddingTop: 40 }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: Colors.gray900 }}>
          I am a...
        </Text>
        <Text style={{ fontSize: 14, color: Colors.gray500, marginTop: 6, marginBottom: 40 }}>
          நான் ஒரு... — Choose your role to personalise the app
        </Text>

        {ROLES.map((item) => {
          const isSelected = selected === item.role;
          return (
            <TouchableOpacity
              key={item.role}
              onPress={() => setSelected(item.role)}
              activeOpacity={0.8}
              style={[
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 20,
                  borderRadius: 16,
                  borderWidth: 2,
                  borderColor: isSelected ? Colors.primary : Colors.gray200,
                  backgroundColor: isSelected ? Colors.primaryBg : Colors.white,
                  marginBottom: 16,
                },
                isSelected && Shadow.sm,
              ]}
            >
              <Text style={{ fontSize: 40, marginRight: 16 }}>{item.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 17, fontWeight: '700', color: Colors.gray900 }} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: '600', marginTop: 1 }}>
                  {item.titleTa}
                </Text>
                <Text style={{ fontSize: 13, color: Colors.gray500, marginTop: 3 }}>
                  {item.desc}
                </Text>
              </View>
              {/* Radio indicator */}
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  borderWidth: 2,
                  borderColor: isSelected ? Colors.primary : Colors.gray300,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {isSelected && (
                  <View
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: 6,
                      backgroundColor: Colors.primary,
                    }}
                  />
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        <Button
          title="Continue →"
          onPress={proceed}
          loading={loading}
          fullWidth
          size="lg"
          style={{ marginTop: 8 }}
        />
      </View>
    </SafeAreaView>
  );
}
