import { Platform } from 'react-native';

import { buildMockPrediction, MOCK_HISTORY_RECORDS } from '@/data/mockClassifications';
import {
  ApiHealthResponse,
  ClassificationResult,
  HistoryRecord,
} from '@/types/classification';

export type InferenceMode = 'offline' | 'api' | 'mock';

const rawMode = process.env.EXPO_PUBLIC_INFERENCE_MODE;
const resolvedMode: InferenceMode =
  rawMode === 'api' || rawMode === 'mock' || rawMode === 'offline'
    ? rawMode
    : 'offline';

/**
 * Inference & API configuration.
 * - `offline` (default): Runs MobileNetV3Small TFLite directly on-device.
 * - `api`: Sends images to FastAPI backend (`EXPO_PUBLIC_API_BASE_URL`).
 * - `mock`: Uses static demonstration predictions.
 */
export const API_CONFIG = {
  inferenceMode: resolvedMode,
  baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8000',
  useMockApi: resolvedMode === 'mock',
  timeoutMs: 15000,
} as const;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function parseErrorDetail(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { detail?: string };
    return data.detail ?? fallback;
  } catch {
    return fallback;
  }
}

export async function checkBackendHealth(): Promise<ApiHealthResponse> {
  if (API_CONFIG.inferenceMode === 'offline') {
    return {
      status: 'ok',
      modelLoaded: true,
      supabaseConfigured: false,
      modelName: 'MobileNetV3Small (Offline TFLite)',
      message: 'Running 100% offline on-device with local history storage.',
    };
  }

  if (API_CONFIG.inferenceMode === 'mock') {
    return {
      status: 'mock',
      modelLoaded: false,
      supabaseConfigured: false,
      modelName: 'MobileNetV3Small (Mock Mode)',
      message: 'Running in mock demonstration mode.',
    };
  }

  const response = await fetch(`${API_CONFIG.baseUrl}/health`);
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return (await response.json()) as ApiHealthResponse;
}

export async function classifyEggImage(imageUri: string): Promise<ClassificationResult> {
  if (!imageUri) {
    throw new Error('An image URI is required for classification.');
  }

  // Simulated demo sample URI always returns deterministic demo output
  if (API_CONFIG.inferenceMode === 'mock' || imageUri.startsWith('demo://')) {
    await delay(500);
    const mock = buildMockPrediction(imageUri);
    return {
      id: `mock-${Date.now()}`,
      imageUri,
      predictedClass: mock.predictedClass,
      probabilities: mock.probabilities,
      confidence: mock.confidence,
      createdAt: new Date().toISOString(),
      isMock: true,
    };
  }

  // On Web, native TFLite is unavailable; automatically route to local FastAPI
  if (API_CONFIG.inferenceMode === 'offline' && Platform.OS !== 'web') {
    const { classifyEggOffline } = await import('@/services/offlineModel');
    return classifyEggOffline(imageUri);
  }

  const formData = new FormData();
  if (Platform.OS === 'web') {
    const fileRes = await fetch(imageUri);
    const blob = await fileRes.blob();
    formData.append('file', blob, 'candled-egg.jpg');
  } else {
    formData.append('file', {
      uri: imageUri,
      name: 'candled-egg.jpg',
      type: 'image/jpeg',
    } as unknown as Blob);
  }

  const apiUrl =
    Platform.OS === 'web' && API_CONFIG.baseUrl.includes('localhost')
      ? 'http://127.0.0.1:8000'
      : API_CONFIG.baseUrl;

  let response: Response;
  try {
    response = await fetch(`${apiUrl}/predict`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      Platform.OS === 'web'
        ? 'Could not reach the local AI server at http://127.0.0.1:8000. Make sure FastAPI is running.'
        : 'Could not reach the AI server. Check your connection and try again.'
    );
  }

  if (!response.ok) {
    const msg = await parseErrorDetail(
      response,
      `Classification request failed (${response.status})`
    );
    throw new Error(msg);
  }

  const data = (await response.json()) as ClassificationResult;
  return {
    ...data,
    imageUri: data.imageUri || imageUri,
  };
}

export async function fetchClassificationHistory(): Promise<HistoryRecord[]> {
  if (API_CONFIG.inferenceMode !== 'api') {
    return MOCK_HISTORY_RECORDS;
  }

  const response = await fetch(`${API_CONFIG.baseUrl}/history`);
  if (!response.ok) {
    const msg = await parseErrorDetail(
      response,
      `Failed to fetch history (${response.status})`
    );
    throw new Error(msg);
  }
  return (await response.json()) as HistoryRecord[];
}

export async function saveClassificationToHistory(
  result: ClassificationResult
): Promise<HistoryRecord> {
  if (API_CONFIG.inferenceMode !== 'api') {
    return {
      ...result,
      savedToCloud: false,
    };
  }

  const response = await fetch(`${API_CONFIG.baseUrl}/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      predictedClass: result.predictedClass,
      confidence: result.confidence,
      probabilities: result.probabilities,
      imageUri: result.imageUri,
      notes: result.notes,
    }),
  });

  if (!response.ok) {
    const msg = await parseErrorDetail(
      response,
      `Failed to save history (${response.status})`
    );
    throw new Error(msg);
  }

  return (await response.json()) as HistoryRecord;
}
