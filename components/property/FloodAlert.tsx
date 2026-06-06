import React from 'react';
import { View, Text } from 'react-native';
import { Colors } from '../../constants/theme';

interface FloodAlertProps {
  floodZone?: string;
  landUseZone?: string;
}

export default function FloodAlert({ floodZone, landUseZone }: FloodAlertProps) {
  const isHighRisk = floodZone?.toLowerCase().includes('high') || floodZone?.toLowerCase().includes('red');
  const isMediumRisk = floodZone?.toLowerCase().includes('medium') || floodZone?.toLowerCase().includes('yellow');

  const riskColor = isHighRisk ? Colors.danger : isMediumRisk ? Colors.warning : Colors.success;
  const riskBg = isHighRisk ? Colors.dangerLight : isMediumRisk ? Colors.warningLight : Colors.successLight;
  const riskLabel = isHighRisk ? 'High Flood Risk' : isMediumRisk ? 'Medium Flood Risk' : 'Low / No Flood Risk';

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: riskBg }}>
        <Text style={{ fontSize: 22 }}>{isHighRisk ? '🚨' : isMediumRisk ? '⚠️' : '✅'}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: riskColor }}>{riskLabel}</Text>
          {floodZone && (
            <Text style={{ fontSize: 11, color: Colors.gray600, marginTop: 2 }}>Zone: {floodZone}</Text>
          )}
        </View>
      </View>

      {landUseZone && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: Colors.infoLight }}>
          <Text style={{ fontSize: 22 }}>🗺️</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.info }}>Land Use Zone</Text>
            <Text style={{ fontSize: 11, color: Colors.gray600, marginTop: 2 }}>{landUseZone}</Text>
          </View>
        </View>
      )}

      {!floodZone && !landUseZone && (
        <View style={{ padding: 12, borderRadius: 12, backgroundColor: Colors.gray100 }}>
          <Text style={{ fontSize: 13, color: Colors.gray500 }}>
            🔍 Flood zone data not available. Contact local CMDA/DTCP office to verify.
          </Text>
        </View>
      )}
    </View>
  );
}
