import React from 'react';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { Colors } from '../../constants/theme';

interface RERABadgeProps {
  reraNumber?: string;
  verified: boolean;
}

export default function RERABadge({ reraNumber, verified }: RERABadgeProps) {
  const openTnrera = () => {
    if (reraNumber) {
      Linking.openURL(`https://tnrera.in/project/details/${reraNumber}`);
    }
  };

  return (
    <TouchableOpacity
      onPress={openTnrera}
      disabled={!reraNumber}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        borderRadius: 12,
        backgroundColor: verified ? Colors.successLight : Colors.gray100,
        borderWidth: 1,
        borderColor: verified ? Colors.primary : Colors.gray200,
      }}
    >
      <Text style={{ fontSize: 22 }}>{verified ? '✅' : '⬜'}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: verified ? Colors.primaryDark : Colors.gray600 }}>
          RERA {verified ? 'Verified' : 'Not Verified'}
        </Text>
        {reraNumber && (
          <Text style={{ fontSize: 11, color: Colors.gray500, marginTop: 1 }}>{reraNumber}</Text>
        )}
      </View>
      {reraNumber && (
        <Text style={{ fontSize: 11, color: Colors.primary, fontWeight: '600' }}>View →</Text>
      )}
    </TouchableOpacity>
  );
}
