import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { Card } from '@/components/Card';
import { MockBanner } from '@/components/MockBanner';
import { ReferenceDetailModal } from '@/components/ReferenceDetailModal';
import { ScreenContainer } from '@/components/ScreenContainer';
import { EGG_REFERENCE } from '@/constants/eggReference';
import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useHistory } from '@/context/HistoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { API_CONFIG } from '@/services/api';
import { EggClass } from '@/types/classification';

const EGG_CLASSES: EggClass[] = ['Balut', 'Penoy', 'Baog'];

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { records } = useHistory();
  const [selectedClass, setSelectedClass] = useState<EggClass | null>(null);

  return (
    <ScreenContainer>
      <BrandHeader subtitle="Balut, Penoy & Baog AI Classifier" />

      {API_CONFIG.inferenceMode === 'mock' && <MockBanner />}

      {/* Monochrome Editorial Hero Card */}
      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        <View style={styles.heroHeader}>
          <View style={styles.heroIconWrap}>
            <MaterialCommunityIcons
              name="camera-iris"
              size={22}
              color="#FFFFFF"
            />
          </View>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>
              {API_CONFIG.inferenceMode === 'offline' ? 'On-Device AI' : 'Live AI'}
            </Text>
          </View>
        </View>

        <View style={styles.heroBody}>
          <Text style={styles.heroTitle}>Scan Candled Egg</Text>
          <Text style={styles.heroSub}>
            Illuminate the egg in a dim environment and capture a centered frame.
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)/camera')}
          style={({ pressed }) => [
            styles.heroCta,
            {
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.985 : 1 }],
            },
          ]}
        >
          <MaterialCommunityIcons
            name="flashlight"
            size={18}
            color={colors.primary}
          />
          <Text style={[styles.heroCtaText, { color: colors.primary }]}>
            Open Candling Camera
          </Text>
          <MaterialCommunityIcons
            name="arrow-right"
            size={17}
            color={colors.primary}
          />
        </Pressable>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            ARCHITECTURE
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            MobileNetV3
          </Text>
          <Text style={[styles.statHint, { color: colors.textSecondary }]}>
            94.25% Test Accuracy
          </Text>
        </Card>

        <Pressable
          style={styles.statPressable}
          onPress={() => router.push('/(tabs)/history')}
        >
          <Card style={styles.statCard}>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              SAVED SCANS
            </Text>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {records.length}
            </Text>
            <Text style={[styles.statHint, { color: colors.textSecondary }]}>
              View History ›
            </Text>
          </Card>
        </Pressable>
      </View>

      {/* Compact 1-by-1 Candling Guide */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Candling Guide
        </Text>
        <Text style={[styles.sectionMeta, { color: colors.textMuted }]}>
          Tap to inspect
        </Text>
      </View>

      <View style={styles.guideList}>
        {EGG_CLASSES.map((eggClass) => {
          const info = EGG_REFERENCE[eggClass];
          return (
            <Pressable
              key={eggClass}
              onPress={() => setSelectedClass(eggClass)}
            >
              {({ pressed }) => (
                <Card
                  style={[
                    styles.guideRowCard,
                    {
                      opacity: pressed ? 0.85 : 1,
                      transform: [{ scale: pressed ? 0.99 : 1 }],
                    },
                  ]}
                >
                  <Image
                    source={info.image}
                    style={[styles.guideThumb, { borderColor: colors.border }]}
                    contentFit="cover"
                  />
                  <View style={styles.guideTextCol}>
                    <Text style={[styles.guideName, { color: colors.text }]}>
                      {info.title}
                    </Text>
                    <Text
                      style={[styles.guideSub, { color: colors.textSecondary }]}
                      numberOfLines={1}
                    >
                      {info.subtitle}
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={20}
                    color={colors.textMuted}
                  />
                </Card>
              )}
            </Pressable>
          );
        })}
      </View>

      <ReferenceDetailModal
        eggClass={selectedClass}
        onClose={() => setSelectedClass(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: Spacing.md - 2,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPill: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: Radii.full,
  },
  heroPillText: {
    fontFamily: FontFamily.semiBold,
    color: '#FFFFFF',
    fontSize: 11.5,
  },
  heroBody: {
    gap: 3,
  },
  heroTitle: {
    fontFamily: FontFamily.bold,
    color: '#FFFFFF',
    fontSize: 21,
    letterSpacing: -0.4,
  },
  heroSub: {
    fontFamily: FontFamily.regular,
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13.5,
    lineHeight: 19,
  },
  heroCta: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.md,
    paddingVertical: 13,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: 2,
  },
  heroCtaText: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm + 2,
  },
  statPressable: {
    flex: 1,
  },
  statCard: {
    flex: 1,
    gap: 2,
    paddingVertical: Spacing.md - 2,
  },
  statLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    letterSpacing: 0.9,
  },
  statValue: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    letterSpacing: -0.3,
  },
  statHint: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16.5,
    letterSpacing: -0.2,
  },
  sectionMeta: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  guideList: {
    gap: Spacing.sm,
  },
  guideRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm + 2,
    gap: Spacing.md,
  },
  guideThumb: {
    width: 48,
    height: 48,
    borderRadius: Radii.sm,
    borderWidth: 1,
  },
  guideTextCol: {
    flex: 1,
    gap: 2,
  },
  guideName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  guideSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12.5,
  },
});
