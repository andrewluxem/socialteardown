// Zod schemas for content: the board contract (docs/CONTENT-CONTRACT.md) and
// the markdown pages. Kept free of astro:content imports so Vitest and plain
// Node can validate files directly.
import { z } from 'astro/zod';
import { INDUSTRY_KEYS } from '../config/industries.ts';
import { BLOB_HOST } from '../config/blob.ts';
import { CAPPING_DIMENSIONS, DIMENSION_KEYS, SCORE_MAX, SCORE_MIN } from '../config/rubric.ts';
import { SEASON_KEYS } from '../config/seasons.ts';
import { mtDate } from './dates.ts';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Longest caption first line a board may carry. The scorer cuts longer ones. */
export const FIRST_LINE_MAX = 200;

/**
 * A thumbnail reference: a path under /shots/ (samples, built by
 * src/pages/shots/) or an https URL on the site's own Vercel Blob store with
 * no credentials, port or empty path. Any other URL is refused, and the
 * vercel.json CSP would not load it.
 */
export function isThumbnailRef(v: string): boolean {
  if (!v || /\s/.test(v)) return false;
  if (/^\/shots\/\S+$/.test(v)) return true;
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return false;
  }
  return u.protocol === 'https:' && u.hostname === BLOB_HOST && !u.username && !u.password && u.port === '' && u.pathname.length > 1;
}

/**
 * YAML parses unquoted `2026-10-07` as a Date at UTC midnight. Normalize to a
 * plain `YYYY-MM-DD` string so calendar dates never drift across time zones.
 */
export const isoDate = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected a YYYY-MM-DD date'),
);

/** Full timestamps (ISO 8601 with offset). */
export const isoDateTime = z.coerce.date();

export const industrySchema = z.enum(INDUSTRY_KEYS);
export const formatSchema = z.enum(['image', 'carousel', 'reel']);
const slug = z.string().regex(SLUG, 'must be lowercase, URL-safe (a-z, 0-9, hyphens)');
const brandFields = { brand: z.string().min(1), brand_slug: slug };

/** The post on Instagram: /p/ or /reel/, no query string (a tracking one could ride in). */
const permalinkSchema = z
  .string()
  .regex(/^https:\/\/www\.instagram\.com\/(?:[A-Za-z0-9._]+\/)?(?:p|reel)\/[A-Za-z0-9_-]+\/$/, 'permalink must be an instagram.com post or reel URL');

/** Text the site shows as is. Refuses raw check ids. */
const publicText = z
  .string()
  .trim()
  .min(1)
  .refine((v) => !/\b(?:hook|clear|vis|copy|cta|brand|trust|hyg)_[a-z_]+\b/.test(v), 'raw check ids are not public text');

export const dimensionSchema = z.strictObject({
  score: z.number().int().min(SCORE_MIN).max(SCORE_MAX),
  note: publicText,
  source: z.enum(['check', 'judgment', 'both']),
});

// strictObject: a missing OR an unknown dimension fails the build.
export const dimensionsSchema = z.strictObject({
  hook: dimensionSchema,
  clarity: dimensionSchema,
  visual_hierarchy: dimensionSchema,
  copy_voice: dimensionSchema,
  cta: dimensionSchema,
  brand_recognizability: dimensionSchema,
  trust: dimensionSchema,
  technical_hygiene: dimensionSchema,
});

export const checkSchema = z.strictObject({
  dimension: z.enum(DIMENSION_KEYS),
  name: publicText,
  // unverified: our capture was incomplete, so the check was left out of the
  // score. It never counts against the brand and renders neutral.
  result: z.enum(['pass', 'fail', 'unverified']),
  detail: publicText.optional(),
});

const postBase = z.strictObject({
  id: slug,
  ...brandFields,
  industry: industrySchema,
  handle: z.string().regex(/^[A-Za-z0-9._]{1,30}$/, 'handle has no @'),
  format: formatSchema,
  posted_at: isoDateTime,
  permalink: permalinkSchema,
  // Never the full caption. Empty when the post has none.
  caption_first_line: z.string().max(FIRST_LINE_MAX).regex(/^[^\r\n]*$/, 'one line only'),
  thumbnail: z.string().refine(isThumbnailRef, `thumbnail must be an https URL on ${BLOB_HOST}`).nullable(),
  dimensions: dimensionsSchema,
  checks: z.array(checkSchema).default([]),
  // The day a person confirmed the 1 on Trust or Technical hygiene.
  cap_confirmed_on: isoDate.optional(),
  // Set when a score was changed after publication; shown on the scorecard.
  correction: z.strictObject({ date: isoDate, note: publicText }).optional(),
});

/**
 * Hard-fail gate. A 1 on a capping dimension caps the post publicly, so it
 * must be backed by a failed check of that dimension with a detail, and by the
 * date a person confirmed it. Without both the build fails.
 */
export const postSchema = postBase.superRefine((p, ctx) => {
  const capped = CAPPING_DIMENSIONS.filter((k) => p.dimensions[k].score === 1);
  for (const k of capped) {
    if (!p.checks.some((c) => c.dimension === k && c.result === 'fail' && c.detail)) {
      ctx.addIssue({ code: 'custom', path: ['dimensions', k, 'score'], message: `${k} is 1 (capped) but no failed ${k} check with a detail backs it` });
    }
  }
  if (capped.length && !p.cap_confirmed_on) {
    ctx.addIssue({ code: 'custom', path: ['cap_confirmed_on'], message: 'a capped post needs the date a person confirmed it; until then list it in held' });
  }
  if (!capped.length && p.cap_confirmed_on) {
    ctx.addIssue({ code: 'custom', path: ['cap_confirmed_on'], message: 'only a capped post carries cap_confirmed_on' });
  }
});

/**
 * A post that belongs to a retail season, scored or not. Facts only, no score:
 * the season pages are open to search engines while scoring is a draft.
 */
export const seasonPostSchema = z.strictObject({
  season: z.enum(SEASON_KEYS),
  ...brandFields,
  industry: industrySchema,
  format: formatSchema,
  posted_at: isoDateTime,
  permalink: permalinkSchema,
  caption_first_line: z.string().max(FIRST_LINE_MAX).regex(/^[^\r\n]*$/, 'one line only'),
  // The caption's own words, such as "20% off".
  offer: z.string().min(1).max(60).optional(),
});

export const scoreboardSchema = z
  .strictObject({
    date: isoDate,
    generated_at: isoDateTime,
    rubric_version: z.string().regex(/^\d+\.\d+(?:-draft)?$/, 'rubric_version looks like 1.0 or 1.0-draft'),
    panel_size: z.number().int().positive(),
    posts: z.array(postSchema).min(1),
    held: z.array(z.strictObject(brandFields)).default([]),
    not_scored: z
      .array(z.strictObject({ ...brandFields, permalink: permalinkSchema, reason: z.enum(['daily_cap', 'incomplete_capture']) }))
      .default([]),
    not_collected: z.array(z.strictObject(brandFields)).default([]),
    season_posts: z.array(seasonPostSchema).default([]),
  })
  .superRefine((day, ctx) => {
    const seen = new Set<string>();
    day.posts.forEach((p, i) => {
      const issue = (key: string, message: string) => ctx.addIssue({ code: 'custom', path: ['posts', i, key], message });
      if (seen.has(p.id)) issue('id', `Duplicate post id "${p.id}"`);
      seen.add(p.id);
      const prefix = `${day.date}-${p.brand_slug}-`;
      if (!p.id.startsWith(prefix) || !/^[1-9]\d*$/.test(p.id.slice(prefix.length))) issue('id', `id must be ${prefix}<n>`);
      if (mtDate(p.posted_at) !== day.date) issue('posted_at', `posted ${mtDate(p.posted_at)} Mountain Time, not ${day.date}`);
    });
    day.season_posts.forEach((p, i) => {
      if (mtDate(p.posted_at) !== day.date) {
        ctx.addIssue({ code: 'custom', path: ['season_posts', i, 'posted_at'], message: `posted ${mtDate(p.posted_at)} Mountain Time, not ${day.date}` });
      }
    });
  });

export const pageSchema = z.strictObject({
  title: z.string().min(1),
  description: z.string().min(1),
});

export type Post = z.infer<typeof postSchema>;
export type SeasonPost = z.infer<typeof seasonPostSchema>;
export type ScoreboardDay = z.infer<typeof scoreboardSchema>;
export type Dimensions = z.infer<typeof dimensionsSchema>;
export type Check = z.infer<typeof checkSchema>;
export type PostFormat = z.infer<typeof formatSchema>;
