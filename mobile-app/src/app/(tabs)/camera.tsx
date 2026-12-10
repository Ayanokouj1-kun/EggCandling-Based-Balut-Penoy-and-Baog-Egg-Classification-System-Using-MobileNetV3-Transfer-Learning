import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandHeader } from '@/components/BrandHeader';
import { Card } from '@/components/Card';
import { ErrorCallout } from '@/components/ErrorCallout';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Radii, Spacing } from '@/constants/theme';
import { useEasterEgg } from '@/context/EasterEggContext';
import { useAppTheme } from '@/context/ThemeContext';

export default function CameraScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { resetSequence } = useEasterEgg();
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const navigateToPreview = (
    imageUri: string,
    source: 'camera' | 'gallery'
  ) => {
    setErrorMessage(null);
    router.push({
      pathname: '/preview',
      params: { imageUri, source },
    });
  };

  const handleCapture = async () => {
    if (!cameraRef.current || capturing) return;
    try {
      setErrorMessage(null);
      setCapturing(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.9,
      });
      if (photo?.uri) {
        let finalUri = photo.uri;
        if (photo.width && photo.height) {
          const side = Math.round(Math.min(photo.width, photo.height) * 0.78);
          const originX = Math.max(0, Math.round((photo.width - side) / 2));
          const originY = Math.max(0, Math.round((photo.height - side) / 2));
          const cropped = await ImageManipulator.manipulateAsync(
            photo.uri,
            [{ crop: { originX, originY, width: side, height: side } }],
            { compress: 0.92, format: ImageManipulator.SaveFormat.JPEG }
          );
          finalUri = cropped.uri;
        }
        navigateToPreview(finalUri, 'camera');
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to capture photo.'
      );
    } finally {
      setCapturing(false);
    }
  };

  const handlePickFromGallery = async () => {
    try {
      setErrorMessage(null);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.9,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        resetSequence();
        navigateToPreview(result.assets[0].uri, 'gallery');
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to open photo library.'
      );
    }
  };

  return (
    <ScreenContainer scrollable={false}>
      <View style={styles.header}>
        <BrandHeader subtitle="Center the illuminated egg inside the guide" />
      </View>

      {errorMessage && (
        <View style={styles.errorWrap}>
          <ErrorCallout
            title="Capture Issue"
            message={errorMessage}
            onDismiss={() => setErrorMessage(null)}
          />
        </View>
      )}

      <View
        style={[
          styles.cameraFrame,
          {
            backgroundColor: colors.surfaceSecondary,
            borderColor: colors.border,
          },
        ]}
      >
        {permission?.granted ? (
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="back"
            enableTorch={torchEnabled}
          >
            <View style={styles.overlay}>
              <View style={styles.eggGuide} />
              <Text style={styles.guideLabel}>Align egg over candling light</Text>
            </View>
          </CameraView>
        ) : (
          <View style={styles.permissionBox}>
            <View
              style={[
                styles.permissionIcon,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <MaterialCommunityIcons
                name="camera-iris"
                size={30}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.permissionTitle, { color: colors.text }]}>
              Camera Access Required
            </Text>
            <Text
              style={[styles.permissionBody, { color: colors.textSecondary }]}
            >
              Enable camera permission to capture candling photos, or choose an
              image from your gallery below.
            </Text>
            <PrimaryButton
              label="Allow Camera Access"
              icon="shield-check-outline"
              onPress={requestPermission}
              style={styles.permissionBtn}
            />
          </View>
        )}
      </View>

      <Card style={styles.controlsCard}>
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => setTorchEnabled((prev) => !prev)}
            style={({ pressed }) => [
              styles.iconAction,
              {
                backgroundColor: torchEnabled
                  ? colors.primary
                  : colors.surfaceSecondary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={torchEnabled ? 'flashlight' : 'flashlight-off'}
              size={21}
              color={torchEnabled ? colors.primaryText : colors.text}
            />
            <Text
              style={[
                styles.iconActionLabel,
                { color: torchEnabled ? colors.primaryText : colors.text },
              ]}
            >
              {torchEnabled ? 'Torch On' : 'Torch'}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleCapture}
            disabled={!permission?.granted || capturing}
            style={({ pressed }) => [
              styles.shutterOuter,
              {
                borderColor: colors.primary,
                opacity: !permission?.granted || capturing ? 0.4 : 1,
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
            ]}
          >
            <View
              style={[styles.shutterInner, { backgroundColor: colors.primary }]}
            />
          </Pressable>

          <Pressable
            onPress={handlePickFromGallery}
            style={({ pressed }) => [
              styles.iconAction,
              {
                backgroundColor: colors.surfaceSecondary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="image-multiple-outline"
              size={21}
              color={colors.text}
            />
            <Text style={[styles.iconActionLabel, { color: colors.text }]}>
              Gallery
            </Text>
          </Pressable>
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 3,
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13.5,
  },
  errorWrap: {
    marginBottom: Spacing.sm,
  },
  cameraFrame: {
    flex: 1,
    borderRadius: Radii.xl,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.14)',
    gap: Spacing.md,
  },
  eggGuide: {
    width: 175,
    height: 235,
    borderRadius: 115,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.88)',
  },
  guideLabel: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.48)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radii.full,
  },
  permissionBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  permissionIcon: {
    width: 60,
    height: 60,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  permissionTitle: {
    fontSize: 17.5,
    fontWeight: '700',
  },
  permissionBody: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  permissionBtn: {
    marginTop: Spacing.sm,
    width: '100%',
  },
  controlsCard: {
    marginBottom: Spacing.md,
    paddingVertical: Spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  iconAction: {
    width: 82,
    paddingVertical: 11,
    borderRadius: Radii.md,
    alignItems: 'center',
    gap: 4,
  },
  iconActionLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  shutterOuter: {
    width: 72,
    height: 72,
    borderRadius: Radii.full,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 56,
    height: 56,
    borderRadius: Radii.full,
  },
});
