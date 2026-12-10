import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { InfoRow } from '@/components/InfoRow';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useEasterEgg } from '@/context/EasterEggContext';
import { useAppTheme } from '@/context/ThemeContext';
import { classifyEggImage } from '@/services/api';

export default function PreviewScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { registerRetake, resetSequence } = useEasterEgg();
  const { imageUri, source } = useLocalSearchParams<{
    imageUri?: string;
    source?: string;
  }>();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClassify = async () => {
    if (!imageUri) {
      setErrorMessage('No photo selected. Please capture or choose an egg photo.');
      return;
    }

    try {
      resetSequence();
      setErrorMessage(null);
      setSubmitting(true);
      const result = await classifyEggImage(imageUri);
      router.replace({
        pathname: '/result',
        params: {
          resultJson: JSON.stringify(result),
        },
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to classify this image. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    if (source === 'camera') {
      const triggered = registerRetake();
      if (triggered) return;
    } else {
      resetSequence();
    }
    router.back();
  };

  return (
    <ScreenContainer>
      <Card style={styles.imageCard}>
        <View
          style={[
            styles.imageFrame,
            { backgroundColor: colors.surfaceSecondary },
          ]}
        >
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.previewImage}
              contentFit="contain"
            />
          ) : (
            <View style={styles.emptyImage}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No image selected
              </Text>
            </View>
          )}

          {/* Watermark Overlay on Photo when Classification Fails */}
          {errorMessage && (
            <View style={styles.watermarkOverlay}>
              <View style={styles.watermarkHeader}>
                <View style={styles.watermarkBadge}>
                  <MaterialCommunityIcons
                    name="alert-circle-outline"
                    size={18}
                    color="#FFFFFF"
                  />
                  <Text style={styles.watermarkTitle}>Not Recognized</Text>
                </View>
                <Pressable
                  onPress={() => setErrorMessage(null)}
                  hitSlop={8}
                  style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={18}
                    color="rgba(255,255,255,0.85)"
                  />
                </Pressable>
              </View>
              <Text style={styles.watermarkMessage}>{errorMessage}</Text>
            </View>
          )}
        </View>
      </Card>

      <Card style={styles.checklistCard}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Candling Quality Check
        </Text>
        <InfoRow label="Egg Alignment" value="Centered in frame" />
        <InfoRow label="Environment" value="Dim room + candling light" />
        <InfoRow label="Model Input" value="224 × 224 px (MobileNetV3)" isLast />
      </Card>

      <View style={styles.actions}>
        <PrimaryButton
          label={submitting ? 'Classifying Egg...' : 'Classify Egg'}
          icon="shimmer"
          loading={submitting}
          disabled={!imageUri}
          onPress={handleClassify}
        />
        <PrimaryButton
          label="Retake Photo"
          variant="outline"
          icon="camera-retake-outline"
          disabled={submitting}
          onPress={handleRetake}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  imageCard: {
    padding: Spacing.sm,
  },
  imageFrame: {
    width: '100%',
    height: 340,
    borderRadius: Radii.md,
    overflow: 'hidden',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  emptyImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  watermarkOverlay: {
    position: 'absolute',
    left: Spacing.sm + 2,
    right: Spacing.sm + 2,
    bottom: Spacing.sm + 2,
    backgroundColor: 'rgba(10, 10, 10, 0.78)',
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: 6,
  },
  watermarkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  watermarkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  watermarkTitle: {
    fontFamily: FontFamily.bold,
    color: '#FFFFFF',
    fontSize: 13.5,
  },
  watermarkMessage: {
    fontFamily: FontFamily.regular,
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 12.5,
    lineHeight: 18,
  },
  checklistCard: {
    gap: Spacing.xs,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15.5,
    marginBottom: Spacing.xs,
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
});
