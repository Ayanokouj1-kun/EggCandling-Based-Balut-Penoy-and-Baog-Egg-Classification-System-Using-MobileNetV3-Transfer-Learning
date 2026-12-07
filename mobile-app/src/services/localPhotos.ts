import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import { Platform } from 'react-native';

const PHOTO_DIR = FileSystem.documentDirectory
  ? `${FileSystem.documentDirectory}egg-history/`
  : null;

/**
 * Persists a captured or picked egg photo locally on the device so it survives
 * cache eviction (Android/iOS) and page reloads (Web).
 */
export async function persistEggPhoto(
  sourceUri: string,
  recordId: string
): Promise<string> {
  if (!sourceUri) return '';

  if (Platform.OS === 'web') {
    if (sourceUri.startsWith('data:')) {
      return sourceUri;
    }
    try {
      const resized = await ImageManipulator.manipulateAsync(
        sourceUri,
        [{ resize: { width: 480 } }],
        {
          compress: 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        }
      );
      if (resized.base64) {
        return `data:image/jpeg;base64,${resized.base64}`;
      }
    } catch {
      // Fallback to original URI if resize fails
    }
    return sourceUri;
  }

  if (!PHOTO_DIR) return sourceUri;

  try {
    await FileSystem.makeDirectoryAsync(PHOTO_DIR, { intermediates: true });
    const safeId = recordId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const destUri = `${PHOTO_DIR}${safeId}.jpg`;
    await FileSystem.copyAsync({ from: sourceUri, to: destUri });
    return destUri;
  } catch {
    return sourceUri;
  }
}

export async function deleteSavedPhoto(photoUri: string): Promise<void> {
  if (Platform.OS === 'web' || !PHOTO_DIR || !photoUri.startsWith(PHOTO_DIR)) {
    return;
  }
  try {
    await FileSystem.deleteAsync(photoUri, { idempotent: true });
  } catch {
    // Ignore cleanup errors
  }
}

export async function deleteAllSavedPhotos(): Promise<void> {
  if (Platform.OS === 'web' || !PHOTO_DIR) return;
  try {
    await FileSystem.deleteAsync(PHOTO_DIR, { idempotent: true });
  } catch {
    // Ignore cleanup errors
  }
}
