import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { Colors } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

// Toggle: 'phone' | 'email'
type LoginMode = 'phone' | 'email';

export default function Login() {
  const [mode, setMode] = useState<LoginMode>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('91') && digits.length === 12) return `+${digits}`;
    if (digits.length === 10) return `+91${digits}`;
    return raw;
  };

  const validate = (): boolean => {
    if (mode === 'phone') {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 10) {
        setError('Enter a valid 10-digit mobile number');
        return false;
      }
    } else {
      if (!email.includes('@') || !email.includes('.')) {
        setError('Enter a valid email address');
        return false;
      }
    }
    setError('');
    return true;
  };

  const sendOtp = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      if (mode === 'phone') {
        const formattedPhone = formatPhone(phone);
        const { error: otpError } = await supabase.auth.signInWithOtp({
          phone: formattedPhone,
        });
        if (otpError) throw otpError;
        router.push({ pathname: '/(auth)/otp', params: { phone: formattedPhone, mode: 'phone' } });
      } else {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: email.trim().toLowerCase(),
          options: { shouldCreateUser: true },
        });
        if (otpError) throw otpError;
        router.push({ pathname: '/(auth)/otp', params: { phone: email.trim().toLowerCase(), mode: 'email' } });
      }
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Failed to send OTP. Try again.');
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
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 28 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={{ marginTop: 48, marginBottom: 40 }}>
            <View style={{
              width: 64, height: 64, borderRadius: 18,
              backgroundColor: Colors.primaryLight,
              alignItems: 'center', justifyContent: 'center', marginBottom: 24,
            }}>
              <Text style={{ fontSize: 32 }}>🏠</Text>
            </View>
            <Text style={{ fontSize: 28, fontWeight: '800', color: Colors.gray900 }}>
              Welcome back
            </Text>
            <Text style={{ fontSize: 14, color: Colors.gray500, marginTop: 6 }}>
              வரவேற்கிறோம் — Sign in to continue
            </Text>
          </View>

          {/* Mode toggle: Phone / Email */}
          <View style={{
            flexDirection: 'row',
            backgroundColor: Colors.gray100,
            borderRadius: 12,
            padding: 4,
            marginBottom: 28,
          }}>
            {(['phone', 'email'] as LoginMode[]).map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => { setMode(m); setError(''); }}
                style={{
                  flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center',
                  backgroundColor: mode === m ? Colors.white : 'transparent',
                }}
              >
                <Text style={{
                  fontSize: 14, fontWeight: '700',
                  color: mode === m ? Colors.gray900 : Colors.gray400,
                }}>
                  {m === 'phone' ? '📱 Mobile' : '📧 Email'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Input */}
          {mode === 'phone' ? (
            <>
              <Input
                label="Mobile Number"
                placeholder="98765 43210"
                value={phone}
                onChangeText={(t) => { setPhone(t); setError(''); }}
                keyboardType="phone-pad"
                error={error}
                maxLength={13}
                autoCapitalize="none"
                leftIcon={
                  <Text style={{ fontSize: 15, color: Colors.gray500, fontWeight: '600' }}>
                    🇮🇳 +91
                  </Text>
                }
              />
              <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 8, lineHeight: 18 }}>
                We'll send a 6-digit OTP to verify your number.{'\n'}
                நாங்கள் உங்கள் எண்ணை சரிபார்க்க OTP அனுப்புவோம்.
              </Text>
            </>
          ) : (
            <>
              <Input
                label="Email Address"
                placeholder="you@example.com"
                value={email}
                onChangeText={(t) => { setEmail(t); setError(''); }}
                keyboardType="email-address"
                autoCapitalize="none"
                error={error}
              />
              <Text style={{ fontSize: 12, color: Colors.gray400, marginTop: 8, lineHeight: 18 }}>
                We'll send a 6-digit OTP to your email.{'\n'}
                உங்கள் மின்னஞ்சலுக்கு OTP அனுப்புவோம்.
              </Text>
            </>
          )}

          <Button
            title="Send OTP"
            onPress={sendOtp}
            loading={loading}
            fullWidth
            size="lg"
            style={{ marginTop: 32 }}
          />

          <Text style={{
            fontSize: 12, color: Colors.gray400,
            textAlign: 'center', marginTop: 24, lineHeight: 18,
          }}>
            By continuing, you agree to our{' '}
            <Text style={{ color: Colors.primary }}>Terms of Service</Text> and{' '}
            <Text style={{ color: Colors.primary }}>Privacy Policy</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
