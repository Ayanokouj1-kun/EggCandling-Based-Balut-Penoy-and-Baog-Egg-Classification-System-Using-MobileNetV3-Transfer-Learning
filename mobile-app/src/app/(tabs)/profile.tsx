import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { Card } from '@/components/Card';
import { InfoRow } from '@/components/InfoRow';
import { ScreenContainer } from '@/components/ScreenContainer';
import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { API_CONFIG, checkBackendHealth } from '@/services/api';
import { ApiHealthResponse } from '@/types/classification';

export default function ProfileScreen() {
  const { colors } = useAppTheme();
  const [health, setHealth] = useState<ApiHealthResponse | null>(null);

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
    return () => {
      active = false;
    };
  }, []);

  return (
    <ScreenContainer>
      <BrandHeader subtitle="System Information & Thesis Details" />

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
        <InfoRow label="Test Accuracy" value="94.25% (87 test images)" />
        <InfoRow label="History Storage" value="Local Only (Device Storage)" />
        <InfoRow label="Theme" value="Monochrome Light" isLast />
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Dataset Summary
        </Text>
        <InfoRow label="Total Images Used" value="1,395 candled egg images" />
        <InfoRow label="Data Splits" value="1,221 Train · 87 Val · 87 Test" />
        <InfoRow label="Balut Samples" value="784 images" />
        <InfoRow label="Penoy Samples" value="488 images" />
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
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15.5,
    marginBottom: Spacing.xs,
  },
});
