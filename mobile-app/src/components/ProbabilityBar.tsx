import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { EggClass } from '@/types/classification';

interface ProbabilityBarProps {
  label: EggClass;
  probability: number;
  isTop?: boolean;
}

export function ProbabilityBar({
  label,
  probability,
  isTop = false,
}: ProbabilityBarProps) {
  const { colors } = useAppTheme();
  const percentage = Math.round(probability * 100);

  const barColor =
    label === 'Balut'
      ? colors.balut
      : label === 'Penoy'
        ? colors.penoy
        : label === 'Baog'
          ? colors.baog
          : colors.unclassified;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text
          style={[
            styles.label,
            {
              color: isTop ? colors.text : colors.textSecondary,
              fontFamily: isTop ? FontFamily.bold : FontFamily.medium,
            },
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.value,
            {
              color: isTop ? colors.text : colors.textSecondary,
              fontFamily: isTop ? FontFamily.bold : FontFamily.medium,
            },
          ]}
        >
          {percentage}%
        </Text>
      </View>
      <View
        style={[
          styles.track,
          { backgroundColor: colors.surfaceSecondary },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${Math.max(2, Math.min(100, percentage))}%`,
              backgroundColor: isTop ? barColor : colors.textMuted,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs + 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
  },
  value: {
    fontSize: 14,
  },
  track: {
    height: 8,
    borderRadius: Radii.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radii.full,
  },
});
