import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ClassBadge } from '@/components/ClassBadge';
import { EGG_REFERENCE } from '@/constants/eggReference';
import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { EggClass } from '@/types/classification';

interface ReferenceDetailModalProps {
  eggClass: EggClass | null;
  onClose: () => void;
}

export function ReferenceDetailModal({
  eggClass,
  onClose,
}: ReferenceDetailModalProps) {
  const { colors } = useAppTheme();
  const [scaleAnim] = useState(() => new Animated.Value(0.94));
  const [opacityAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (eggClass) {
      scaleAnim.setValue(0.94);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 7,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [eggClass, scaleAnim, opacityAnim]);

  if (!eggClass) return null;
  const info = EGG_REFERENCE[eggClass];

  return (
    <Modal
      visible={Boolean(eggClass)}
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
            <View style={styles.topRow}>
              <ClassBadge eggClass={eggClass} size="md" />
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

            <View
              style={[
                styles.photoWrap,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Image
                source={info.image}
                style={styles.photo}
                contentFit="contain"
              />
            </View>

            <View style={styles.body}>
              <View style={styles.titleWrap}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {info.title}
                </Text>
                <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                  {info.subtitle}
                </Text>
              </View>

              <Text style={[styles.prose, { color: colors.textSecondary }]}>
                {info.overview}
              </Text>

              <Text style={[styles.prose, { color: colors.text }]}>
                {info.candlingNote}
              </Text>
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
    maxWidth: 420,
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoWrap: {
    width: '100%',
    height: 220,
    borderRadius: Radii.md,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  body: {
    gap: Spacing.sm + 2,
  },
  titleWrap: {
    gap: 2,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  prose: {
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    lineHeight: 20,
  },
});
