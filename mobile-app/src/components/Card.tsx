import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'muted';
}

export function Card({ children, style, variant = 'default' }: CardProps) {
  const { colors, resolvedScheme } = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        variant === 'default' && resolvedScheme === 'light' && styles.lightShadow,
        {
          backgroundColor:
            variant === 'muted' ? colors.surfaceSecondary : colors.surface,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    padding: Spacing.md + 2,
  },
  lightShadow: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 10,
    },
    android: {
      elevation: 1.5,
    },
    default: {},
  }),
});
