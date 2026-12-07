import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CreditsModal } from '@/components/CreditsModal';
import { FontFamily, Radii, Spacing } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

interface BrandHeaderProps {
  subtitle?: string;
}

export function BrandHeader({ subtitle }: BrandHeaderProps) {
  const { colors } = useAppTheme();
  const [creditsVisible, setCreditsVisible] = useState(false);

  return (
    <>
      <View style={styles.container}>
        <Image
          source={require('../../assets/images/EggCandlingLogo.png')}
          style={styles.logo}
          contentFit="contain"
        />
        <View style={styles.textWrap}>
          <Text style={[styles.brandTitle, { color: colors.text }]}>
            Candlix
          </Text>
          {subtitle ? (
            <Text style={[styles.brandSub, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <Pressable
          onPress={() => setCreditsVisible(true)}
          hitSlop={8}
          style={({ pressed }) => [
            styles.creditsBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.75 : 1,
              transform: [{ scale: pressed ? 0.94 : 1 }],
            },
          ]}
        >
          <MaterialCommunityIcons
            name="certificate-outline"
            size={20}
            color={colors.text}
          />
        </Pressable>
      </View>

      <CreditsModal
        visible={creditsVisible}
        onClose={() => setCreditsVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  logo: {
    width: 64,
    height: 64,
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  brandTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    letterSpacing: -0.5,
  },
  brandSub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
  },
  creditsBtn: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
