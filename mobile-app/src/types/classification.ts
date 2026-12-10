/**
 * Domain types for Balut, Penoy, and Baog egg candling classification.
 */

export type EggClass = 'Balut' | 'Penoy' | 'Baog' | 'Unclassified';

export type ClassProbabilities = Record<EggClass, number>;

export interface ClassificationResult {
  id: string;
  imageUri: string;
  predictedClass: EggClass;
  probabilities: ClassProbabilities;
  confidence: number;
  createdAt: string;
  /** Clearly flags Phase 1 demonstration data vs. live MobileNetV3Small inference. */
  isMock: boolean;
  notes?: string;
}

export interface HistoryRecord extends ClassificationResult {
  savedToCloud: boolean;
}

export interface ApiHealthResponse {
  status: 'ok' | 'mock';
  modelLoaded: boolean;
  supabaseConfigured?: boolean;
  modelName: string;
  message: string;
}
