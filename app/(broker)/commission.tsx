import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/theme';

export default function CommissionScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 24, marginBottom: 8 }}>🚧</Text>
        <Text style={{ fontSize: 16, color: Colors.gray400 }}>Commission</Text>
      </View>
    </SafeAreaView>
  );
}
