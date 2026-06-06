import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { Colors, Shadow } from '../../constants/theme';

interface SatelliteToggleProps {
  isSatellite: boolean;
  onToggle: () => void;
}

export default function SatelliteToggle({ isSatellite, onToggle }: SatelliteToggleProps) {
  return (
    <TouchableOpacity
      onPress={onToggle}
      style={[{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: Colors.white,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
      }, Shadow.md]}
    >
      <Text style={{ fontSize: 14 }}>{isSatellite ? '🗺️' : '🛰️'}</Text>
      <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.gray700 }}>
        {isSatellite ? 'Map' : 'Satellite'}
      </Text>
    </TouchableOpacity>
  );
}
