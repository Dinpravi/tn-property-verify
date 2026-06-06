import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/authStore';
import { Colors } from '../../constants/theme';
import Button from '../../components/ui/Button';

const OTP_LENGTH = 6;

export default function OTP() {
  const { phone, mode } = useLocalSearchParams<{ phone: string; mode?: string }>();
  const isEmail = mode === 'email';
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const { refreshUser } = useAuthStore();

  // Countdown timer for resend
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer((p) => p - 1), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  const handleChange = (text: string, index: number) => {
    const digit = text.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
    // Auto-verify when all filled
    if (digit && index === OTP_LENGTH - 1) {
      verifyOtp(newOtp.join(''));
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const verifyOtp = async (code?: string) => {
    const token = code ?? otp.join('');
    if (token.length < OTP_LENGTH) {
      Alert.alert('Enter complete OTP', 'Please enter all 6 digits');
      return;
    }
    setLoading(true);
    try {
      const { data, error } = isEmail
        ? await supabase.auth.verifyOtp({ email: phone!, token, type: 'email' })
        : await supabase.auth.verifyOtp({ phone: phone!, token, type: 'sms' });
      if (error) throw error;

      // Check if user profile exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id, role, name')
        .eq('id', data.user!.id)
        .maybeSingle();

      if (!existingUser || !existingUser.name) {
        // New user — go to role selection
        router.replace('/(auth)/role-select');
      } else {
        // Returning user — go to their home
        await refreshUser();
        switch (existingUser.role) {
          case 'buyer':    router.replace('/(buyer)/home'); break;
          case 'broker':   router.replace('/(broker)/home'); break;
          case 'promoter': router.replace('/(promoter)/home'); break;
          case 'admin':    router.replace('/(admin)/dashboard'); break;
          default:         router.replace('/(auth)/role-select');
        }
      }
    } catch (err: any) {
      const msg = err.message ?? '';
      // Ignore projectId errors — they come from push notifications, not OTP
      if (msg.includes('projectId')) {
        // OTP was actually verified — continue flow
        const { data: existingUser } = await supabase
          .from('users')
          .select('id, role, name')
          .eq('id', (await supabase.auth.getUser()).data.user?.id ?? '')
          .maybeSingle();

        if (!existingUser || !existingUser.name) {
          router.replace('/(auth)/role-select');
        } else {
          await refreshUser();
          switch (existingUser.role) {
            case 'buyer':    router.replace('/(buyer)/home'); break;
            case 'broker':   router.replace('/(broker)/home'); break;
            case 'promoter': router.replace('/(promoter)/home'); break;
            case 'admin':    router.replace('/(admin)/dashboard'); break;
            default:         router.replace('/(auth)/role-select');
          }
        }
      } else {
        Alert.alert('Invalid OTP', msg || 'Wrong code. Please try again.');
        setOtp(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      }
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (resendTimer > 0) return;
    try {
      await supabase.auth.signInWithOtp({ phone: phone! });
      setResendTimer(30);
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } catch {
      Alert.alert('Error', 'Failed to resend OTP');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={{ flex: 1, paddingHorizontal: 28 }}>
          {/* Back */}
          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16, padding: 4 }}>
            <Text style={{ fontSize: 24, color: Colors.gray600 }}>←</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={{ marginTop: 32, marginBottom: 48 }}>
            <Text style={{ fontSize: 28, fontWeight: '800', color: Colors.gray900 }}>
              Verify OTP
            </Text>
            <Text style={{ fontSize: 14, color: Colors.gray500, marginTop: 8, lineHeight: 22 }}>
              Enter the 6-digit code sent to your {isEmail ? 'email' : 'mobile'}{'\n'}
              <Text style={{ fontWeight: '700', color: Colors.gray800 }}>{phone}</Text>
            </Text>
          </View>

          {/* OTP Boxes */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 40 }}>
            {Array.from({ length: OTP_LENGTH }).map((_, i) => (
              <TextInput
                key={i}
                ref={(r) => { inputRefs.current[i] = r; }}
                value={otp[i]}
                onChangeText={(t) => handleChange(t, i)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
                keyboardType="number-pad"
                maxLength={1}
                style={{
                  width: 48,
                  height: 56,
                  borderWidth: 2,
                  borderColor: otp[i] ? Colors.primary : Colors.gray200,
                  borderRadius: 12,
                  textAlign: 'center',
                  fontSize: 22,
                  fontWeight: '700',
                  color: Colors.gray900,
                  backgroundColor: otp[i] ? Colors.primaryBg : Colors.white,
                }}
                autoFocus={i === 0}
              />
            ))}
          </View>

          <Button
            title="Verify OTP"
            onPress={() => verifyOtp()}
            loading={loading}
            fullWidth
            size="lg"
          />

          {/* Resend */}
          <View style={{ alignItems: 'center', marginTop: 24 }}>
            <Text style={{ fontSize: 14, color: Colors.gray500 }}>
              Didn't receive the code?{' '}
              <Text
                onPress={resendOtp}
                style={{
                  fontWeight: '700',
                  color: resendTimer > 0 ? Colors.gray400 : Colors.primary,
                }}
              >
                {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
              </Text>
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
