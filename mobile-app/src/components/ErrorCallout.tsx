import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface ErrorCalloutProps {
  title?: string;
  message: string;
  onDismiss?: () => void;
}

export function ErrorCallout({
  title = 'Something went wrong',
  message,
  onDismiss,
}: ErrorCalloutProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.errorBg,
          borderColor: colors.errorBorder,
        },
      ]}
    >
      <View style={styles.row}>
        <Ionicons
          name="alert-circle"
          size={20}
          color={colors.error}
          style={styles.icon}
        />
        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.error }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>
            {message}
          </Text>
        </View>
        {onDismiss && (
          <Pressable
            onPress={onDismiss}
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <Ionicons name="close" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm + 2,
  },
  icon: {
    marginTop: 1,
  },
  content: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  message: {
    fontSize: 13,
    lineHeight: 18,
  },
});
