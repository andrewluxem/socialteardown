// The checklist page's arithmetic, the same as the methodology page
// describes. Runs in the browser.
import { CAPPING_DIMENSIONS, DIMENSION_KEYS, type Band, type DimensionKey } from '../config/rubric';
import { bandFor } from './scoring';

export type Answer = 'pass' | 'fail' | 'skip';

/** 1 to 5 from the share of checks passed; skipped ones leave the count. */
export function level(answers: Answer[]): number {
  const counted = answers.filter((a) => a !== 'skip');
  // Every check skipped: nothing to hold against the post.
  if (counted.length === 0) return 5;
  const share = counted.filter((a) => a === 'pass').length / counted.length;
  if (share === 1) return 5;
  if (share >= 0.75) return 4;
  if (share >= 0.5) return 3;
  return share > 0 ? 2 : 1;
}

export interface SelfScore {
  dimensions: Record<DimensionKey, number>;
  total: number;
  band: Band;
  /** What to fix first: a 1 that caps the post, else the lowest. Undefined when all are 5. */
  weakest?: DimensionKey;
}

/** answers: by dimension, in check order. CTA's first check is the ask itself. */
export function selfScore(answers: Record<DimensionKey, Answer[]>): SelfScore {
  const dimensions = Object.fromEntries(
    DIMENSION_KEYS.map((k) => [k, k === 'cta' && answers.cta[0] === 'fail' ? 1 : level(answers[k])]),
  ) as Record<DimensionKey, number>;
  const total = DIMENSION_KEYS.reduce((sum, k) => sum + dimensions[k], 0);
  const capping = CAPPING_DIMENSIONS.find((k) => dimensions[k] === 1);
  const low = capping ?? DIMENSION_KEYS.reduce((lo, k) => (dimensions[k] < dimensions[lo] ? k : lo));
  return {
    dimensions,
    total,
    band: bandFor(total, capping !== undefined),
    weakest: dimensions[low] === 5 ? undefined : low,
  };
}
