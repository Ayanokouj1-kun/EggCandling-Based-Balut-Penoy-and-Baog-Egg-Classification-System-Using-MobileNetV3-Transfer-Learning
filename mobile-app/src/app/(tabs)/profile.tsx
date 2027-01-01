import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { Card } from '@/components/Card';
import { InfoRow } from '@/components/InfoRow';
import { ScreenContainer } from '@/components/ScreenContainer';
import { FontFamily, Radii, Spacing, THEME_PRESETS } from '@/constants/theme';
import { useHistory } from '@/context/HistoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { API_CONFIG, checkBackendHealth } from '@/services/api';
import { checkDatabaseStatus, DatabaseStatus } from '@/services/database';
import { ApiHealthResponse } from '@/types/classification';

export default function ProfileScreen() {
  const { colors, themeId, setThemeId, preset } = useAppTheme();
  const { records } = useHistory();
  const [health, setHealth] = useState<ApiHealthResponse | null>(null);
  const [dbStatus, setDbStatus] = useState<DatabaseStatus>({
    available: false,
    label: 'Checking...',
    detail: '',
  });

  useEffect(() => {
    let active = true;
    checkBackendHealth()
      .then((res) => {
        if (active) setHealth(res);
      })
      .catch(() => {
        if (active) {
          setHealth({
            status: 'mock',
            modelLoaded: false,
            modelName: 'MobileNetV3Small',
            message: 'Offline ready.',
          });
        }
      });

    checkDatabaseStatus()
      .then((status) => {
        if (active) setDbStatus(status);
      })
      .catch(() => {
        if (active) {
          setDbStatus({
            available: false,
            label: 'Unavailable',
            detail: 'SQLite check failed',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [records.length]);

  const topRow = THEME_PRESETS.slice(0, 2);
  const bottomRow = THEME_PRESETS.slice(2, 4);

  return (
    <ScreenContainer>
      <BrandHeader subtitle="System Settings & Thesis Details" />

      <Card style={styles.thesisCard}>
        <View style={styles.thesisHeader}>
          <View
            style={[styles.avatar, { backgroundColor: colors.primarySoft }]}
          >
            <MaterialCommunityIcons
              name="school-outline"
              size={24}
              color={colors.primary}
            />
          </View>
          <View style={styles.thesisMeta}>
            <Text style={[styles.eyebrow, { color: colors.textMuted }]}>
              ACADEMIC THESIS PROJECT
            </Text>
            <Text style={[styles.thesisPurpose, { color: colors.text }]}>
              For Thesis Completion
            </Text>
          </View>
        </View>
        <Text style={[styles.thesisTitle, { color: colors.text }]}>
          DEVELOPMENT OF A CANDLING-BASED BALUT AND PENOY EGG CLASSIFICATION
          SYSTEM USING MOBILENETV3 TRANSFER LEARNING
        </Text>
        <InfoRow label="Date Created" value="December 2026" />
        <InfoRow label="Purpose" value="Thesis Completion" isLast />
      </Card>

      {/* 2x2 Theme Grid */}
      <Card style={styles.sectionCard}>
        <View style={styles.themeHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            App Theme
          </Text>
          <Text style={[styles.activeThemeText, { color: colors.textMuted }]}>
            {preset.name}
          </Text>
        </View>

        <View style={styles.themeRows}>
          {[topRow, bottomRow].map((row, rowIdx) => (
            <View key={rowIdx} style={styles.themeRowPair}>
              {row.map((item) => {
                const active = item.id === themeId;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setThemeId(item.id)}
                    style={({ pressed }) => [
                      styles.themeChip,
                      {
                        backgroundColor: active
                          ? colors.primarySoft
                          : colors.surfaceSecondary,
                        borderColor: active ? colors.primary : colors.border,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <View style={styles.swatchWrap}>
                      <View
                        style={[
                          styles.swatchBg,
                          {
                            backgroundColor: item.colors.background,
                            borderColor: item.colors.border,
                          },
                        ]}
                      />
                      <View
                        style={[
                          styles.swatchAccent,
                          { backgroundColor: item.colors.primary },
                        ]}
                      />
                    </View>
                    <Text
                      style={[
                        styles.themeChipText,
                        {
                          color: active ? colors.text : colors.textSecondary,
                          fontFamily: active
                            ? FontFamily.bold
                            : FontFamily.medium,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          System Status
        </Text>
        <InfoRow
          label="Inference Mode"
          value={
            API_CONFIG.inferenceMode === 'offline'
              ? 'Offline On-Device (TFLite)'
              : API_CONFIG.inferenceMode === 'api'
                ? 'Local FastAPI Server'
                : 'Mock Demo'
          }
        />
        <InfoRow
          label="AI Model"
          value={health?.modelName ?? 'MobileNetV3Small'}
        />
        <InfoRow label="Test Accuracy" value="95.64% (527 test images)" />
        <InfoRow label="Database" value="SQLite" />
        <InfoRow
          label="Database Status"
          value={
            dbStatus.available
              ? `${dbStatus.label} · ${dbStatus.detail}`
              : `${dbStatus.label} (${dbStatus.detail})`
          }
        />
        <InfoRow label="Active Theme" value={preset.name} isLast />
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Dataset Summary
        </Text>
        <InfoRow label="Total Images Used" value="5,791 candled egg images" />
        <InfoRow label="Data Splits" value="4,298 Train · 966 Val · 527 Test" />
        <InfoRow label="Balut Samples" value="3,009 images" />
        <InfoRow label="Penoy Samples" value="2,659 images" />
        <InfoRow label="Baog Samples" value="123 images" isLast />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  thesisCard: {
    gap: Spacing.sm,
  },
  thesisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thesisMeta: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    letterSpacing: 1,
  },
  thesisPurpose: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
  },
  thesisTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  sectionCard: {
    gap: Spacing.xs,
  },
  themeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: Spacing.xs,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15.5,
    marginBottom: Spacing.xs,
  },
  activeThemeText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  themeRows: {
    gap: Spacing.sm,
  },
  themeRowPair: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  themeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  swatchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  swatchBg: {
    width: 15,
    height: 15,
    borderRadius: 8,
    borderWidth: 1,
  },
  swatchAccent: {
    width: 15,
    height: 15,
    borderRadius: 8,
    marginLeft: -5,
  },
  themeChipText: {
    flex: 1,
    fontSize: 13.5,
  },
});
