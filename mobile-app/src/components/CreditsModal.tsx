import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface CreditsModalProps {
  visible: boolean;
  onClose: () => void;
}

const RESEARCHERS = [
  'NAVARRA JULMEER',
  'REBUTAR CHARL ANDREW C.',
  'MERANO ANGELOU JOHN M.',
  'MALUNES THAREN GRACE A.',
];

export function CreditsModal({ visible, onClose }: CreditsModalProps) {
  const { colors } = useAppTheme();
  const [scaleAnim] = useState(() => new Animated.Value(0.92));
  const [opacityAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.92);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 7,
          tension: 75,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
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
            <View style={styles.topBar}>
              <View style={styles.badgeRow}>
                <Image
                  source={require('../../assets/images/EggCandlingLogo.png')}
                  style={styles.logo}
                  contentFit="contain"
                />
                <Text style={[styles.badgeText, { color: colors.textMuted }]}>
                  PROJECT CREDITS
                </Text>
              </View>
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

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollBody}
            >
              <Text style={[styles.title, { color: colors.text }]}>
                DEVELOPMENT OF CANDLIX: A CANDLING-BASED
                BALUT AND PENOY EGG CLASSIFICATION MOBILE APPLICATION
                USING MOBILENETV3 TRANSFER LEARNING
              </Text>

              <View
                style={[styles.divider, { backgroundColor: colors.border }]}
              />

              <View
                style={[
                  styles.peopleBox,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                  },
                ]}
              >
                {RESEARCHERS.map((name) => (
                  <Text
                    key={name}
                    style={[styles.personName, { color: colors.text }]}
                  >
                    {name}
                  </Text>
                ))}
              </View>

              <View
                style={[
                  styles.programmerBox,
                  { backgroundColor: colors.primary },
                ]}
              >
                <MaterialCommunityIcons
                  name="code-tags"
                  size={18}
                  color="#FFFFFF"
                />
                <View style={styles.programmerText}>
                  <Text style={styles.programmerLabel}>PROGRAMMER</Text>
                  <Text style={styles.programmerName}>Ayanokouj1x</Text>
                </View>
              </View>
            </ScrollView>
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
    maxWidth: 440,
    maxHeight: '85%',
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logo: {
    width: 26,
    height: 26,
  },
  badgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    letterSpacing: 1.1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    gap: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  divider: {
    height: 1,
  },
  centerBlock: {
    alignItems: 'center',
    gap: 2,
  },
  bodyText: {
    fontFamily: FontFamily.regular,
    fontSize: 12.5,
    textAlign: 'center',
  },
  boldText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    textAlign: 'center',
  },
  degreeText: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    textAlign: 'center',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  peopleBox: {
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  sectionLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  personName: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    letterSpacing: 0.2,
  },
  programmerBox: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm + 2,
  },
  programmerText: {
    alignItems: 'flex-start',
  },
  programmerLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.72)',
  },
  programmerName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
