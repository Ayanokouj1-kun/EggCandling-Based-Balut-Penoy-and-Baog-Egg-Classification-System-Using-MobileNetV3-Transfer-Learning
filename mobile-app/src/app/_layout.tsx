import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
  useFonts,
} from '@expo-google-fonts/space-grotesk';
import { DarkTheme, DefaultTheme, ErrorBoundaryProps, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EasterEggOverlay } from '@/components/EasterEggOverlay';
import { FontFamily } from '@/constants/theme';
import { EasterEggProvider } from '@/context/EasterEggContext';
import { HistoryProvider } from '@/context/HistoryContext';
import { AppThemeProvider, useAppTheme } from '@/context/ThemeContext';

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={ebStyles.container}>
      <Text style={ebStyles.title}>Candlix Startup Error</Text>
      <Text style={ebStyles.message}>{error.message}</Text>
      <Pressable style={ebStyles.button} onPress={retry}>
        <Text style={ebStyles.buttonText}>Retry</Text>
      </Pressable>
    </View>
  );
}

const ebStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0A0A0A',
  },
  message: {
    fontSize: 13,
    color: '#525252',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#0A0A0A',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

function RootNavigator() {
  const { resolvedScheme, colors } = useAppTheme();
  const baseTheme = resolvedScheme === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider
      value={{
        ...baseTheme,
        colors: {
          ...baseTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }}
    >
      <StatusBar style={resolvedScheme === 'dark' ? 'light' : 'dark'} />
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
      <EasterEggProvider>
        <HistoryProvider>
          <RootNavigator />
          <EasterEggOverlay />
        </HistoryProvider>
      </EasterEggProvider>
    </AppThemeProvider>
  );
}
