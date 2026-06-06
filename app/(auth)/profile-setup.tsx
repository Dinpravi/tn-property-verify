import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { supabase, uploadFile } from '../../lib/supabase';
import { useAuthStore } from '../../stores/authStore';
import { Colors } from '../../constants/theme';
import { UserRole } from '../../types';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Avatar from '../../components/ui/Avatar';

export default function ProfileSetup() {
  const { role } = useLocalSearchParams<{ role: UserRole }>();
  const { refreshUser } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reraId, setReraId] = useState('');
  const [pan, setPan] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if ((role === 'broker' || role === 'promoter') && !reraId.trim()) {
      newErrors.reraId = 'RERA ID is required for brokers and promoters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveProfile = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      let profilePhotoUrl: string | undefined;
      if (photoUri) {
        profilePhotoUrl = await uploadFile(
          'profile-photos',
          `${user.id}/avatar.jpg`,
          photoUri,
          'image/jpeg'
        );
      }

      const updates: Record<string, string | undefined> = {
        name: name.trim(),
        email: email.trim() || undefined,
        rera_id: reraId.trim() || undefined,
        pan: pan.trim() || undefined,
        profile_photo: profilePhotoUrl,
        role: role ?? 'buyer',
      };

      const { error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', user.id);

      if (error) throw error;

      await refreshUser();

      switch (role) {
        case 'buyer':    router.replace('/(buyer)/home'); break;
        case 'broker':   router.replace('/(broker)/home'); break;
        case 'promoter': router.replace('/(promoter)/home'); break;
        default:         router.replace('/(buyer)/home');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 28, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={{ marginTop: 32, marginBottom: 32 }}>
            <Text style={{ fontSize: 28, fontWeight: '800', color: Colors.gray900 }}>
              Set Up Profile
            </Text>
            <Text style={{ fontSize: 14, color: Colors.gray500, marginTop: 6 }}>
              சுயவிவரம் அமை — Tell us about yourself
            </Text>
          </View>

          {/* Photo picker */}
          <View style={{ alignItems: 'center', marginBottom: 32 }}>
            <TouchableOpacity onPress={pickPhoto} activeOpacity={0.8}>
              <Avatar uri={photoUri} name={name || 'You'} size={88} />
              <View
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: Colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 2,
                  borderColor: Colors.white,
                }}
              >
                <Text style={{ color: Colors.white, fontSize: 14 }}>+</Text>
              </View>
            </TouchableOpacity>
            <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 8 }}>
              Tap to add photo
            </Text>
          </View>

          {/* Fields */}
          <Input
            label="Full Name *"
            placeholder="Your full name"
            value={name}
            onChangeText={(t) => { setName(t); setErrors((e) => ({ ...e, name: '' })); }}
            error={errors.name}
            style={{ marginBottom: 16 }}
          />

          <Input
            label="Email (optional)"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={{ marginBottom: 16 }}
          />

          {/* Broker / Promoter fields */}
          {(role === 'broker' || role === 'promoter') && (
            <>
              <Input
                label="RERA Registration ID *"
                placeholder="TN/01/2024/XXXXX"
                value={reraId}
                onChangeText={(t) => { setReraId(t); setErrors((e) => ({ ...e, reraId: '' })); }}
                error={errors.reraId}
                autoCapitalize="characters"
                style={{ marginBottom: 16 }}
              />
              <Input
                label="PAN Number (for billing)"
                placeholder="ABCDE1234F"
                value={pan}
                onChangeText={setPan}
                autoCapitalize="characters"
                maxLength={10}
                style={{ marginBottom: 16 }}
              />
            </>
          )}

          {/* Info notice */}
          <View
            style={{
              backgroundColor: Colors.primaryBg,
              borderRadius: 12,
              padding: 14,
              marginTop: 8,
              marginBottom: 32,
            }}
          >
            <Text style={{ fontSize: 12, color: Colors.primaryDark, lineHeight: 18 }}>
              {role === 'buyer'
                ? '✅ Free plan: 5 property searches/day. Upgrade to Premium (₹499/month) for unlimited access.'
                : role === 'broker'
                ? '✅ 7-day free trial. ₹999/month after trial. Certified broker badge after document verification.'
                : '✅ 7-day free trial. ₹2,999/month per project. Verified RERA badge after document check.'}
            </Text>
          </View>

          <Button
            title="Save & Continue →"
            onPress={saveProfile}
            loading={loading}
            fullWidth
            size="lg"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
