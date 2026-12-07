import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
  useFonts,
} from '@expo-google-fonts/space-grotesk';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';

import { FontFamily } from '@/constants/theme';
import { HistoryProvider } from '@/context/HistoryContext';
import { AppThemeProvider, useAppTheme } from '@/context/ThemeContext';

function RootNavigator() {
  const { colors } = useAppTheme();

  return (
    <ThemeProvider
      value={{
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }}
    >
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerTitleStyle: {
            fontFamily: FontFamily.semiBold,
            fontSize: 17,
          },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="preview"
          options={{
            title: 'Image Preview',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="result"
          options={{
            title: 'Classification Result',
            headerBackTitle: 'Preview',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  return (
    <AppThemeProvider>
      <HistoryProvider>
        <RootNavigator />
      </HistoryProvider>
    </AppThemeProvider>
  );
}
