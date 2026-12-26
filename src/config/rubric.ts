// The social rubric: 8 dimensions, 1 to 5 each, total 8 to 40. Once a board is
// published the keys are part of the content contract and must not change; only
// display names may.

/**
 * The rubric the site describes. While it contains "-draft" every board page is
 * noindex and labelled draft scoring, and the scorer may publish from a draft
 * codebook. The scorer's export compares its own version with this value.
 */
export const RUBRIC_VERSION: string = '1.0-draft';

export function isDraftVersion(version: string): boolean {
  return version.includes('-draft');
}

/** "1.0-draft" reads "1.0 draft"; "1.0" stays "1.0". */
export function rubricLabel(version: string): string {
  return version.replace('-', ' ');
}

export const DIMENSIONS = {
  hook: 'Hook',
  clarity: 'Clarity',
  visual_hierarchy: 'Visual & hierarchy',
  copy_voice: 'Copy & voice',
  cta: 'Call to action',
  brand_recognizability: 'Brand recognizability',
  trust: 'Trust',
  technical_hygiene: 'Technical hygiene',
} as const;

export type DimensionKey = keyof typeof DIMENSIONS;

export const DIMENSION_KEYS = Object.keys(DIMENSIONS) as [DimensionKey, ...DimensionKey[]];

/** A score of 1 on any of these caps the post regardless of its total. */
export const CAPPING_DIMENSIONS: readonly DimensionKey[] = ['trust', 'technical_hygiene'];

export const SCORE_MIN = 1;
export const SCORE_MAX = 5;
export const TOTAL_MAX = DIMENSION_KEYS.length * SCORE_MAX;

export const BANDS = {
  strong: { label: 'Strong', range: '33-40', min: 33 },
  solid: { label: 'Solid', range: '24-32', min: 24 },
  weak: { label: 'Weak', range: 'under 24', min: 0 },
  capped: { label: 'Capped', range: '(a 1 on Trust or Technical hygiene)', min: 0 },
} as const;

export type Band = keyof typeof BANDS;
