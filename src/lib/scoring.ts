// Everything derived from dimension scores. None of these values are stored in
// content; the pipeline writes raw dimension scores only.
import { BANDS, CAPPING_DIMENSIONS, DIMENSION_KEYS, type Band, type DimensionKey } from '../config/rubric';
import type { Dimensions } from './schemas';

type HasDimensions = { dimensions: Dimensions };

export function total(e: HasDimensions): number {
  return DIMENSION_KEYS.reduce((sum, k) => sum + e.dimensions[k].score, 0);
}

export function isCapped(e: HasDimensions): boolean {
  return CAPPING_DIMENSIONS.some((k) => e.dimensions[k].score === 1);
}

export function bandFor(totalScore: number, capped: boolean): Band {
  if (capped) return 'capped';
  if (totalScore >= BANDS.strong.min) return 'strong';
  if (totalScore >= BANDS.solid.min) return 'solid';
  return 'weak';
}

export function band(e: HasDimensions): Band {
  return bandFor(total(e), isCapped(e));
}

/** The dimension that dragged the post down most; ties go to rubric order. */
export function lowestDimension(e: HasDimensions): DimensionKey {
  return DIMENSION_KEYS.reduce((lo, k) => (e.dimensions[k].score < e.dimensions[lo].score ? k : lo));
}

/** The dimension responsible for a cap, if any (trust before technical_hygiene). */
export function cappingDimension(e: HasDimensions): DimensionKey | undefined {
  return CAPPING_DIMENSIONS.find((k) => e.dimensions[k].score === 1);
}

export interface Scored<T> {
  post: T;
  total: number;
  capped: boolean;
  band: Band;
}

export function score<T extends HasDimensions>(e: T): Scored<T> {
  const t = total(e);
  const capped = isCapped(e);
  return { post: e, total: t, capped, band: bandFor(t, capped) };
}

/**
 * Leaderboard order: every non-capped post first by total descending, then
 * capped posts by total descending. Ties break on brand, then id, so the
 * order is stable across builds.
 */
export function rank<T extends HasDimensions & { brand: string; id: string }>(posts: T[]): Scored<T>[] {
  return posts.map(score).sort((a, b) => {
    if (a.capped !== b.capped) return a.capped ? 1 : -1;
    if (a.total !== b.total) return b.total - a.total;
    return a.post.brand.localeCompare(b.post.brand) || a.post.id.localeCompare(b.post.id);
  });
}

export interface BestWorst<T> {
  best?: Scored<T>;
  worst?: Scored<T>;
}

/**
 * Best: the highest total among uncapped posts. Worst: the first capped post in
 * leaderboard order, or failing that the lowest total. Never the same post.
 */
export function bestAndWorst<T extends HasDimensions & { brand: string; id: string }>(posts: T[]): BestWorst<T> {
  const ranked = rank(posts);
  const best = ranked.find((s) => !s.capped);
  const worst = ranked.find((s) => s.capped) ?? ranked[ranked.length - 1];
  return { best, worst: worst === best ? undefined : worst };
}

export function average(nums: number[]): number {
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}
