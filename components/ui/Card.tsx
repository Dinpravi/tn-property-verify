import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Colors, Shadow } from '../../constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  shadow?: 'sm' | 'md' | 'lg' | 'none';
  padding?: number;
}

export default function Card({ children, style, shadow = 'sm', padding = 16 }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: Colors.white,
          borderRadius: 16,
          padding,
        },
        shadow !== 'none' && Shadow[shadow],
        style,
      ]}
    >
      {children}
    </View>
  );
}
