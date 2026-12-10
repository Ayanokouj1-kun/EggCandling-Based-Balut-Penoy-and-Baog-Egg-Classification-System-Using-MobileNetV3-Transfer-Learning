import * as ImageManipulator from 'expo-image-manipulator';
import * as jpeg from 'jpeg-js';
import { Platform } from 'react-native';
import type { TfliteModel } from 'react-native-fast-tflite';

import { ClassificationResult, EggClass } from '@/types/classification';

const INPUT_SIZE = 224;
const CLASS_NAMES: EggClass[] = ['Balut', 'Penoy', 'Baog'];

let cachedModel: TfliteModel | null = null;

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = globalThis.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getModel(): Promise<TfliteModel> {
  if (Platform.OS === 'web') {
    throw new Error(
      'Offline classification requires the Android APK. Switch to API mode for browser testing.'
    );
  }

  if (!cachedModel) {
    try {
      const { Asset } = await import('expo-asset');
      const asset = Asset.fromModule(
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        require('../../assets/models/mobilenetv3_egg_classifier.tflite')
      );
      await asset.downloadAsync();
      const modelUri = asset.localUri ?? asset.uri;

      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const tflite = require('react-native-fast-tflite') as typeof import('react-native-fast-tflite');
      if (typeof tflite.loadTensorflowModel !== 'function') {
        throw new Error('TFLite loader is unavailable in this runtime.');
      }
      cachedModel = await tflite.loadTensorflowModel({ url: modelUri }, []);
    } catch (error) {
      throw new Error(
        `On-device model could not be initialized. (${
          error instanceof Error ? error.message : String(error)
        })`
      );
    }
  }

  return cachedModel;
}

async function imageUriToRgbTensor(imageUri: string): Promise<Float32Array> {
  // First measure dimensions so we can center-crop to a square before resizing
  const probed = await ImageManipulator.manipulateAsync(imageUri, [], {
    compress: 1,
    format: ImageManipulator.SaveFormat.JPEG,
  });

  const side = Math.min(probed.width, probed.height);
  const originX = Math.max(0, Math.round((probed.width - side) / 2));
  const originY = Math.max(0, Math.round((probed.height - side) / 2));

  const manipulated = await ImageManipulator.manipulateAsync(
    probed.uri,
    [
      { crop: { originX, originY, width: side, height: side } },
      { resize: { width: INPUT_SIZE, height: INPUT_SIZE } },
    ],
    {
      compress: 0.95,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    }
  );

  if (!manipulated.base64) {
    throw new Error('Could not process the selected egg image.');
  }

  const jpegBytes = base64ToUint8Array(manipulated.base64);
  const decoded = jpeg.decode(jpegBytes, {
    useTArray: true,
    formatAsRGBA: true,
  });

  const pixelCount = INPUT_SIZE * INPUT_SIZE;
  const rgb = new Float32Array(pixelCount * 3);
  const rgba = decoded.data;

  for (let i = 0; i < pixelCount; i += 1) {
    const srcIdx = i * 4;
    const dstIdx = i * 3;
    rgb[dstIdx] = rgba[srcIdx];
    rgb[dstIdx + 1] = rgba[srcIdx + 1];
    rgb[dstIdx + 2] = rgba[srcIdx + 2];
  }

  return rgb;
}

function validateCandlingTensor(rgb: Float32Array): void {
  const pixelCount = INPUT_SIZE * INPUT_SIZE;
  let sum = 0;
  let sumSq = 0;
  let borderSum = 0;
  let borderCount = 0;

  for (let y = 0; y < INPUT_SIZE; y += 1) {
    for (let x = 0; x < INPUT_SIZE; x += 1) {
      const idx = (y * INPUT_SIZE + x) * 3;
      const avg = (rgb[idx] + rgb[idx + 1] + rgb[idx + 2]) / 3;
      sum += avg;
      sumSq += avg * avg;

      if (y < 20 || y >= INPUT_SIZE - 20 || x < 20 || x >= INPUT_SIZE - 20) {
        borderSum += avg;
        borderCount += 1;
      }
    }
  }

  const mean = sum / pixelCount;
  const variance = Math.max(0, sumSq / pixelCount - mean * mean);
  const std = Math.sqrt(variance);
  const borderMean = borderSum / borderCount;

  if (mean < 3.0 || std < 4.0) {
    throw new Error(
      'No illuminated egg detected. Please turn on the candling light, center the egg in the frame, and try again.'
    );
  }

  if (mean > 105.0 || borderMean > 75.0) {
    throw new Error(
      'The photo provided is not a valid candled egg image. Please place the duck egg over a candling light in a dim environment and capture a centered photo.'
    );
  }
}

export async function classifyEggOffline(
  imageUri: string
): Promise<ClassificationResult> {
  const model = await getModel();
  const inputTensor = await imageUriToRgbTensor(imageUri);

  try {
    validateCandlingTensor(inputTensor);
  } catch (err) {
    const reason =
      err instanceof Error
        ? err.message
        : 'The photo provided is not a valid candled egg image.';
    return {
      id: `local-${Date.now()}`,
      imageUri,
      predictedClass: 'Unclassified',
      probabilities: { Balut: 0, Penoy: 0, Baog: 0, Unclassified: 1 },
      confidence: 1,
      createdAt: new Date().toISOString(),
      isMock: false,
      notes: reason,
    };
  }

  const outputs = await model.run([inputTensor.buffer as ArrayBuffer]);
  const rawProbs = Array.from(new Float32Array(outputs[0]));

  const probabilities = {
    Balut: Number((rawProbs[0] ?? 0).toFixed(6)),
    Penoy: Number((rawProbs[1] ?? 0).toFixed(6)),
    Baog: Number((rawProbs[2] ?? 0).toFixed(6)),
    Unclassified: 0,
  };

  let topClass: EggClass = CLASS_NAMES[0];
  let topProb = -1;
  for (const cls of CLASS_NAMES) {
    if (probabilities[cls] > topProb) {
      topProb = probabilities[cls];
      topClass = cls;
    }
  }

  if (topProb < 0.55) {
    return {
      id: `local-${Date.now()}`,
      imageUri,
      predictedClass: 'Unclassified',
      probabilities: {
        Balut: probabilities.Balut,
        Penoy: probabilities.Penoy,
        Baog: probabilities.Baog,
        Unclassified: Number((1 - topProb).toFixed(6)),
      },
      confidence: Number((1 - topProb).toFixed(6)),
      createdAt: new Date().toISOString(),
      isMock: false,
      notes:
        'The photo provided is not a valid candled egg image. Please place the duck egg over a candling light in a dim environment and capture a centered photo.',
    };
  }

  return {
    id: `local-${Date.now()}`,
    imageUri,
    predictedClass: topClass,
    probabilities,
    confidence: topProb,
    createdAt: new Date().toISOString(),
    isMock: false,
  };
}
