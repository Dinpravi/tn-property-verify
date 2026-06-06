import React from 'react';
import { View, Text } from 'react-native';
import { GovtProject } from '../../types';
import { Colors } from '../../constants/theme';
import Badge from '../ui/Badge';

const STATUS_BADGE: Record<string, 'info' | 'warning' | 'success' | 'neutral'> = {
  announced: 'info',
  approved: 'warning',
  ongoing: 'warning',
  completed: 'success',
};

const TYPE_ICONS: Record<string, string> = {
  metro: '🚇',
  highway: '🛣️',
  sipcot: '🏭',
  tidco: '🏭',
  smart_city: '🌆',
  airport: '✈️',
  port: '⚓',
  other: '🏗️',
};

interface GovtProjectsProps {
  projects: GovtProject[];
}

export default function GovtProjects({ projects }: GovtProjectsProps) {
  if (projects.length === 0) {
    return (
      <View style={{ padding: 14, backgroundColor: Colors.gray50, borderRadius: 12 }}>
        <Text style={{ fontSize: 13, color: Colors.gray400, textAlign: 'center' }}>
          No government projects recorded nearby
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 10 }}>
      {projects.map((p) => (
        <View
          key={p.id}
          style={{
            padding: 14,
            backgroundColor: Colors.infoLight,
            borderRadius: 12,
            borderLeftWidth: 4,
            borderLeftColor: Colors.info,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Text style={{ fontSize: 20 }}>{TYPE_ICONS[p.type] ?? '🏗️'}</Text>
            <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.gray800, flex: 1 }} numberOfLines={1}>
              {p.name}
            </Text>
            <Badge label={p.status.toUpperCase()} variant={STATUS_BADGE[p.status] ?? 'neutral'} />
          </View>
          <Text style={{ fontSize: 12, color: Colors.gray600, lineHeight: 18 }} numberOfLines={2}>
            {p.description}
          </Text>
          {p.expected_year && (
            <Text style={{ fontSize: 11, color: Colors.gray500, marginTop: 6 }}>
              Expected completion: {p.expected_year}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}
