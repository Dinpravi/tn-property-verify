import React from 'react';
import { View, Text } from 'react-native';
import { Colors } from '../../constants/theme';

interface TrustScoreProps {
  score: number;
  large?: boolean;
}

export default function TrustScore({ score, large = false }: TrustScoreProps) {
  const color =
    score >= 7 ? Colors.success : score >= 4 ? Colors.warning : Colors.danger;
  const label =
    score >= 7 ? 'High Trust' : score >= 4 ? 'Medium Trust' : 'Low Trust';
  const labelTa =
    score >= 7 ? 'அதிக நம்பகம்' : score >= 4 ? 'நடுத்தர நம்பகம்' : 'குறைந்த நம்பகம்';

  const size = large ? 72 : 52;
  const fontSize = large ? 22 : 16;

  return (
    <View style={{ alignItems: 'center' }}>
      {/* Circle */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: large ? 4 : 3,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: color + '15',
        }}
      >
        <Text style={{ fontSize, fontWeight: '800', color }}>{score.toFixed(1)}</Text>
      </View>

      {/* Progress bar */}
      <View
        style={{
          width: size,
          height: 4,
          backgroundColor: Colors.gray100,
          borderRadius: 2,
          marginTop: 6,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            width: `${(score / 10) * 100}%`,
            height: '100%',
            backgroundColor: color,
            borderRadius: 2,
          }}
        />
      </View>

      <Text style={{ fontSize: 11, fontWeight: '600', color, marginTop: 4 }}>{label}</Text>
      {large && (
        <Text style={{ fontSize: 10, color: Colors.gray400, marginTop: 2 }}>{labelTa}</Text>
      )}
    </View>
  );
}
