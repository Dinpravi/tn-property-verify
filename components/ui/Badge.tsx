import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { Colors } from '../../constants/theme';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string }> = {
  success: { bg: Colors.successLight, text: Colors.primaryDark },
  warning: { bg: Colors.warningLight, text: '#92400e' },
  danger: { bg: Colors.dangerLight, text: Colors.danger },
  info: { bg: Colors.infoLight, text: Colors.info },
  neutral: { bg: Colors.gray100, text: Colors.gray600 },
};

export default function Badge({ label, variant = 'neutral', style }: BadgeProps) {
  const colors = variantColors[variant];
  return (
    <View
      style={[
        {
          backgroundColor: colors.bg,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 99,
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.text }}>{label}</Text>
    </View>
  );
}
