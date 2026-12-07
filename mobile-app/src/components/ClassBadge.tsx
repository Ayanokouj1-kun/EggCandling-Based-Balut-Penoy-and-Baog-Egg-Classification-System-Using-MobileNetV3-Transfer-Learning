import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { EggClass } from '@/types/classification';

interface ClassBadgeProps {
  eggClass: EggClass;
  size?: 'sm' | 'md';
}

export function ClassBadge({ eggClass, size = 'sm' }: ClassBadgeProps) {
  const { colors } = useAppTheme();

  const isBalut = eggClass === 'Balut';
  const isPenoy = eggClass === 'Penoy';

  const bg = isBalut
    ? colors.primary
    : isPenoy
      ? colors.surfaceSecondary
      : colors.surface;
  const fg = isBalut ? colors.primaryText : colors.text;
  const borderColor = isBalut ? colors.primary : colors.border;

  return (
    <View
      style={[
        styles.badge,
        size === 'md' && styles.badgeMd,
        { backgroundColor: bg, borderColor },
      ]}
    >
      <Text
        style={[
          styles.text,
          size === 'md' && styles.textMd,
          { color: fg },
        ]}
      >
        {eggClass}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  badgeMd: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  text: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  textMd: {
    fontSize: 14,
  },
});
