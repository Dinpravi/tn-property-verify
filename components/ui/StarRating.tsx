import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/theme';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  editable?: boolean;
  onRate?: (rating: number) => void;
  showLabel?: boolean;
}

export default function StarRating({
  rating,
  maxStars = 5,
  size = 16,
  editable = false,
  onRate,
  showLabel = false,
}: StarRatingProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {Array.from({ length: maxStars }).map((_, i) => {
        const filled = i < Math.round(rating);
        return (
          <TouchableOpacity
            key={i}
            disabled={!editable}
            onPress={() => onRate?.(i + 1)}
            activeOpacity={0.7}
          >
            <Text style={{ fontSize: size, color: filled ? Colors.warning : Colors.gray300 }}>
              ★
            </Text>
          </TouchableOpacity>
        );
      })}
      {showLabel && (
        <Text style={{ fontSize: size * 0.8, color: Colors.gray500, marginLeft: 4 }}>
          {rating.toFixed(1)}
        </Text>
      )}
    </View>
  );
}
