import { Image } from 'expo-image';
import React, { useEffect } from 'react';
import { BackHandler, Modal, StyleSheet, View } from 'react-native';

import { useEasterEgg } from '@/context/EasterEggContext';

export function EasterEggOverlay() {
  const { isActive } = useEasterEgg();

  useEffect(() => {
    if (!isActive) return;

    const backSub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => {
      backSub.remove();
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
