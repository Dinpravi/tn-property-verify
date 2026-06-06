import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { Colors } from '../../constants/theme';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../lib/supabase';

export default function LanguageToggle() {
  const { user, setUser } = useAuthStore();
  const lang = user?.language ?? 'en';

  const toggle = async () => {
    const newLang = lang === 'en' ? 'ta' : 'en';
    if (user) {
      const updated = { ...user, language: newLang as 'en' | 'ta' };
      setUser(updated);
      await supabase.from('users').update({ language: newLang }).eq('id', user.id);
    }
  };

  return (
    <TouchableOpacity
      onPress={toggle}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.gray100,
        borderRadius: 20,
        padding: 4,
      }}
    >
      {(['en', 'ta'] as const).map((l) => (
        <View
          key={l}
          style={[
            { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
            lang === l && { backgroundColor: Colors.primary },
          ]}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: '600',
              color: lang === l ? Colors.white : Colors.gray500,
            }}
          >
            {l === 'en' ? 'EN' : 'தமிழ்'}
          </Text>
        </View>
      ))}
    </TouchableOpacity>
  );
}
