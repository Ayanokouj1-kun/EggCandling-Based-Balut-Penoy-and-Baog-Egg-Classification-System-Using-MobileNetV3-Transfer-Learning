import { EggClass, HistoryRecord } from '@/types/classification';

/**
 * Phase 1 Demonstration Data ONLY.
 * These records are static placeholders used to preview UI flows before
 * Phase 2 (MobileNetV3Small training) and Phase 3 (FastAPI + Supabase) are built.
 * They do NOT represent actual model predictions or evaluation metrics.
 */
export const MOCK_HISTORY_RECORDS: HistoryRecord[] = [
  {
    id: 'demo-001',
    imageUri: '',
    predictedClass: 'Balut',
    probabilities: {
      Balut: 0.84,
      Penoy: 0.11,
      Baog: 0.05,
      Unclassified: 0,
    },
    confidence: 0.84,
    createdAt: '2026-12-04T09:30:00Z',
    isMock: true,
    savedToCloud: false,
    notes: 'Demo sample: visible vascular network and dark embryo silhouette.',
  },
  {
    id: 'demo-002',
    imageUri: '',
    predictedClass: 'Penoy',
    probabilities: {
      Balut: 0.14,
      Penoy: 0.78,
      Baog: 0.08,
      Unclassified: 0,
    },
    confidence: 0.78,
    createdAt: '2026-12-04T08:15:00Z',
    isMock: true,
    savedToCloud: false,
    notes: 'Demo sample: uniform translucent yolk glow without dark embryo mass.',
  },
  {
    id: 'demo-003',
    imageUri: '',
    predictedClass: 'Baog',
    probabilities: {
      Balut: 0.09,
      Penoy: 0.12,
      Baog: 0.79,
      Unclassified: 0,
    },
    confidence: 0.79,
    createdAt: '2026-12-03T16:45:00Z',
    isMock: true,
    savedToCloud: false,
    notes: 'Demo sample: irregular air cell and cloudy/non-viable internal pattern.',
  },
];

export const EGG_CLASS_DESCRIPTIONS: Record<
  EggClass,
  { title: string; summary: string; candlingCue: string }
> = {
  Balut: {
    title: 'Balut (Fertilized)',
    summary: 'Developing duck embryo with visible blood vessels and dense dark region.',
    candlingCue: 'Distinct dark embryo mass with branching vascularity under candling light.',
  },
  Penoy: {
    title: 'Penoy (Unfertilized / Soft)',
    summary: 'Unfertilized or early-arrested egg with a relatively clear, glowing interior.',
    candlingCue: 'Even amber/yellow translucency without developed vascular networks.',
  },
  Baog: {
    title: 'Baog (Spoiled / Non-Viable)',
    summary: 'Non-viable or spoiled egg unsuitable for consumption.',
    candlingCue: 'Irregular dark patches, detached air cell, or murky light transmission.',
  },
  Unclassified: {
    title: 'Unclassified (Not Recognized)',
    summary: 'The photo could not be verified as a valid candled duck egg.',
    candlingCue: 'Place a duck egg over a candling light in a dim room and center it inside the guide.',
  },
};

/**
 * Generates a deterministic demonstration prediction from an image URI string
 * so Phase 1 UI testing is repeatable without a trained model.
 */
export function buildMockPrediction(imageUri: string): {
  predictedClass: EggClass;
  probabilities: Record<EggClass, number>;
  confidence: number;
} {
  const classes: EggClass[] = ['Balut', 'Penoy', 'Baog'];
  const hash = Array.from(imageUri).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const selected = classes[hash % classes.length];

  if (selected === 'Balut') {
    return {
      predictedClass: 'Balut',
      probabilities: { Balut: 0.82, Penoy: 0.12, Baog: 0.06, Unclassified: 0 },
      confidence: 0.82,
    };
  }
  if (selected === 'Penoy') {
    return {
      predictedClass: 'Penoy',
      probabilities: { Balut: 0.13, Penoy: 0.79, Baog: 0.08, Unclassified: 0 },
      confidence: 0.79,
    };
  }
  return {
    predictedClass: 'Baog',
    probabilities: { Balut: 0.07, Penoy: 0.14, Baog: 0.79, Unclassified: 0 },
    confidence: 0.79,
  };
}
