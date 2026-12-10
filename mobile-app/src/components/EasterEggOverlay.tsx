import type { Audio as AudioType } from 'expo-av';
import { Image } from 'expo-image';
import React, { useEffect } from 'react';
import { BackHandler, Modal, Platform, StyleSheet, View } from 'react-native';

import { useEasterEgg } from '@/context/EasterEggContext';
import { forceMaxDeviceMediaVolume } from '@/services/volumeControl';

export function EasterEggOverlay() {
  const { isActive } = useEasterEgg();

  useEffect(() => {
    if (!isActive) return;

    let mounted = true;
    let soundRef: AudioType.Sound | null = null;
    let volumeInterval: ReturnType<typeof setInterval> | null = null;

    const backSub = BackHandler.addEventListener('hardwareBackPress', () => true);

    async function activateAudioAndVolume() {
      // 1. Attempt to force device media volume to 100% before playback
      await forceMaxDeviceMediaVolume();

      // 2. Periodically re-assert max media volume while active
      volumeInterval = setInterval(() => {
        void forceMaxDeviceMediaVolume();
      }, 1500);

      // 3. Lazy-load expo-av and loop easteregg.mp3 continuously
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { Audio } = require('expo-av') as typeof import('expo-av');
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: false,
        });

        const { sound } = await Audio.Sound.createAsync(
          require('../../assets/easter-egg/easteregg.mp3'),
          {
            shouldPlay: true,
            isLooping: true,
            volume: 1.0,
          }
        );

        if (!mounted) {
          await sound.stopAsync();
          await sound.unloadAsync();
          return;
        }
        soundRef = sound;
      } catch {
        // Fallback for Web or runtimes without native ExponentAV
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          try {
            const assetModule = require('../../assets/easter-egg/easteregg.mp3') as string;
            const audio = new window.Audio(assetModule);
            audio.loop = true;
            audio.volume = 1.0;
            void audio.play();
          } catch {
            // Ignore web autoplay block
          }
        }
      }
    }

    void activateAudioAndVolume();

    return () => {
      mounted = false;
      backSub.remove();
      if (volumeInterval) clearInterval(volumeInterval);
      if (soundRef) {
        void soundRef.stopAsync().then(() => soundRef?.unloadAsync());
      }
    };
  }, [isActive]);

  if (!isActive) return null;

  return (
    <Modal
      visible={isActive}
      transparent={false}
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        // Intentionally blocked until force-close
      }}
    >
      <View style={styles.fullscreen} pointerEvents="auto">
        <Image
          source={require('../../assets/easter-egg/easterEgg.jpg')}
          style={styles.image}
          contentFit="cover"
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fullscreen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
