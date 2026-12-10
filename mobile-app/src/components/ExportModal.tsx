import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { ExportFormat } from '@/services/historyExport';

interface ExportModalProps {
  visible: boolean;
  exporting: ExportFormat | null;
  onSelect: (format: ExportFormat) => void;
  onClose: () => void;
}

const FORMAT_OPTIONS: {
  id: ExportFormat;
  label: string;
  desc: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  {
    id: 'csv',
    label: 'CSV',
    desc: 'Comma-separated values for spreadsheets',
    icon: 'file-delimited-outline',
  },
  {
    id: 'xlsx',
    label: 'Excel (XLSX)',
    desc: 'Formatted Microsoft Excel workbook',
    icon: 'file-excel-outline',
  },
  {
    id: 'pdf',
    label: 'PDF',
    desc: 'Printable report with summary table',
    icon: 'file-pdf-box',
  },
  {
    id: 'json',
    label: 'JSON',
    desc: 'Structured data with full fields',
    icon: 'code-json',
  },
];

export function ExportModal({
  visible,
  exporting,
  onSelect,
  onClose,
}: ExportModalProps) {
  const { colors } = useAppTheme();
  const [scaleAnim] = useState(() => new Animated.Value(0.94));
  const [opacityAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.94);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 7,
          tension: 85,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, scaleAnim, opacityAnim]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.text }]}>
                Export History
              </Text>
              <Pressable
                onPress={onClose}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.closeBtn,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={18}
                  color={colors.text}
                />
              </Pressable>
            </View>

            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Choose a file format to save or share your records.
            </Text>

            <View style={styles.list}>
              {FORMAT_OPTIONS.map((opt) => {
                const isBusy = exporting === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    disabled={Boolean(exporting)}
                    onPress={() => onSelect(opt.id)}
                    style={({ pressed }) => [
                      styles.optionRow,
                      {
                        backgroundColor: colors.surfaceSecondary,
                        borderColor: colors.border,
                        opacity: exporting && !isBusy ? 0.5 : pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.iconWrap,
                        { backgroundColor: colors.surface },
                      ]}
                    >
                      {isBusy ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <MaterialCommunityIcons
                          name={opt.icon}
                          size={22}
                          color={colors.primary}
                        />
                      )}
                    </View>
                    <View style={styles.optionText}>
                      <Text style={[styles.optionLabel, { color: colors.text }]}>
                        {opt.label}
                      </Text>
                      <Text
                        style={[
                          styles.optionDesc,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {opt.desc}
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={20}
                      color={colors.textMuted}
                    />
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 10, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    marginBottom: Spacing.md,
  },
  list: {
    gap: Spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.sm + 4,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 14.5,
  },
  optionDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
  },
});
