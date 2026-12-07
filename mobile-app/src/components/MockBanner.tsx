import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface MockBannerProps {
  message?: string;
}

export function MockBanner({
  message = 'Phase 1 Demonstration Mode: Predictions and history shown here use mock data, not a trained MobileNetV3 model.',
}: MockBannerProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.warningBg,
          borderColor: colors.border,
        },
      ]}
    >
      <Ionicons
        name="information-circle-outline"
        size={18}
        color={colors.warning}
        style={styles.icon}
      />
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.sm + 4,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  icon: {
    marginTop: 1,
  },
  text: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
});
