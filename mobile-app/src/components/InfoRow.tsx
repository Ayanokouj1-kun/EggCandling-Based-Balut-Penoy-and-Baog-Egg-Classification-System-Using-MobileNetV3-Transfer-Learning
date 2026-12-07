import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FontFamily, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface InfoRowProps {
  label: string;
  value: string;
  isLast?: boolean;
}

export function InfoRow({ label, value, isLast = false }: InfoRowProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.row,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        {label}
      </Text>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 3,
    gap: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  value: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    flexShrink: 1,
    textAlign: 'right',
  },
});
