import { NativeModules, Platform } from 'react-native';

export interface VolumeResult {
  maxVolume: number;
  currentVolume: number;
  isMaxReached: boolean;
}

interface NativeCandlixVolume {
  forceMaxMediaVolume: () => Promise<VolumeResult>;
}

/**
 * Attempts to set the Android device's media stream (STREAM_MUSIC) volume
 * to 100% using Android AudioManager.setStreamVolume().
 * Returns null on unsupported platforms/runtimes or if restricted by the OS.
 */
export async function forceMaxDeviceMediaVolume(): Promise<VolumeResult | null> {
  if (Platform.OS !== 'android') {
    return null;
  }

  const nativeModule = NativeModules.CandlixVolume as
    | NativeCandlixVolume
    | undefined;

  if (!nativeModule?.forceMaxMediaVolume) {
    return null;
  }

  try {
    return await nativeModule.forceMaxMediaVolume();
  } catch {
    return null;
  }
}
