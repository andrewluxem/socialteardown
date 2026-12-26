import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BLOB_HOST } from '../src/config/blob';
import { CHECKS } from '../src/config/checks';
import { INDUSTRY_KEYS } from '../src/config/industries';
import { DIMENSION_KEYS } from '../src/config/rubric';
import { scoreboardSchema } from '../src/lib/schemas';
import { frontmatter } from './helpers';

const dimensions = Object.fromEntries(DIMENSION_KEYS.map((k) => [k, { score: 3, note: 'n', source: 'judgment' }]));
const goodPost: Record<string, unknown> = {
  id: '2026-12-23-fixture-brand-1',
  brand: 'Fixture Brand',
  brand_slug: 'fixture-brand',
  industry: 'other',
  handle: 'fixture.brand',
  format: 'reel',
  posted_at: '2026-12-23T18:00:00Z',
  permalink: 'https://www.instagram.com/p/ABC_12-x/',
  caption_first_line: 'First line',
  thumbnail: `https://${BLOB_HOST}/shots/2026-12-23/2026-12-23-fixture-brand-1.webp`,
  dimensions,
  checks: [{ dimension: 'hook', name: 'Specific image', result: 'pass' }],
};
const good = { date: '2026-12-23', generated_at: '2026-12-24T11:00:00Z', rubric_version: '1.0-draft', panel_size: 78, posts: [goodPost] };

/** Paths of the issues a board raises; empty means it is valid. */
const issues = (board: Record<string, unknown>) =>
  (scoreboardSchema.safeParse({ ...good, ...board }).error?.issues ?? []).map((i) => i.path.join('.'));
const postIssues = (patch: Record<string, unknown>) => issues({ posts: [{ ...goodPost, ...patch }] });
const withScore = (key: string, score: number) => ({ dimensions: { ...dimensions, [key]: { score, note: 'n', source: 'both' } } });

describe('sample boards', () => {
  const dir = join(import.meta.dirname, '../fixtures/scoreboard');
  it.each(readdirSync(dir))('%s is valid, matches its file name and uses the public check names', (file) => {
    const r = scoreboardSchema.safeParse(frontmatter(join(dir, file)));
    expect(r.error?.issues ?? []).toEqual([]);
    expect(`${r.data!.date}.md`).toBe(file);
    for (const c of r.data!.posts.flatMap((p) => p.checks)) expect(CHECKS[c.dimension].map((x) => x.name)).toContain(c.name);
  });
});

describe('board', () => {
  it('accepts the base board, with or without the optional lists', () => {
    expect(issues({})).toEqual([]);
    const b = { brand: 'B', brand_slug: 'b' };
    expect(issues({ held: [b, b], not_collected: [b], not_scored: [{ ...b, permalink: goodPost.permalink, reason: 'daily_cap' }] })).toEqual([]);
  });
  it('refuses a reason on a held post, so an unconfirmed claim is never published', () => {
    expect(issues({ held: [{ brand: 'B', brand_slug: 'b', reason: 'x' }] })).toEqual(['held.0']);
  });
  it('refuses unknown reasons, fields, versions and an empty board', () => {
    expect(issues({ not_scored: [{ brand: 'B', brand_slug: 'b', permalink: goodPost.permalink, reason: 'boring' }] })).toEqual(['not_scored.0.reason']);
    expect(issues({ cost_usd: 2 })).toEqual(['']);
    expect(issues({ rubric_version: 'v1' })).toEqual(['rubric_version']);
    expect(issues({ posts: [] })).toEqual(['posts']);
  });
  it('refuses duplicate ids, and an id from another day or brand', () => {
    expect(issues({ posts: [goodPost, goodPost] })).toEqual(['posts.1.id']);
    expect(postIssues({ id: '2026-12-22-fixture-brand-1' })).toEqual(['posts.0.id']);
    expect(postIssues({ id: '2026-12-23-other-brand-1' })).toEqual(['posts.0.id']);
  });
  it('takes the posting day in Mountain Time', () => {
    expect(postIssues({ posted_at: '2026-12-24T06:59:00Z' })).toEqual([]);
    expect(postIssues({ posted_at: '2026-12-24T07:00:00Z' })).toEqual(['posts.0.posted_at']);
  });
});

describe('post', () => {
  it('needs exactly the eight dimensions, with whole scores from 1 to 5', () => {
    const { trust: _, ...seven } = dimensions;
    expect(postIssues({ dimensions: seven })).toEqual(['posts.0.dimensions.trust']);
    expect(postIssues({ dimensions: { ...dimensions, relevance: dimensions.hook } })).toEqual(['posts.0.dimensions']);
    for (const s of [0, 3.5, 6]) expect(postIssues(withScore('cta', s))).toEqual(['posts.0.dimensions.cta.score']);
  });
  it('refuses private fields such as the full caption, slides or likes', () => {
    for (const k of ['caption', 'media', 'like_count']) expect(postIssues({ [k]: 'x' })).toEqual(['posts.0']);
  });
  it('keeps the caption first line to one line of 200 characters, and allows none', () => {
    expect(postIssues({ caption_first_line: '' })).toEqual([]);
    expect(postIssues({ caption_first_line: 'a\nb' })).toEqual(['posts.0.caption_first_line']);
    expect(postIssues({ caption_first_line: 'a'.repeat(201) })).toEqual(['posts.0.caption_first_line']);
  });
  it('refuses raw check ids in public text', () => {
    expect(postIssues({ checks: [{ dimension: 'cta', name: 'cta_present', result: 'fail' }] })).toEqual(['posts.0.checks.0.name']);
    expect(postIssues({ checks: [{ dimension: 'cta', name: 'Clear ask', result: 'fail', detail: 'hyg_no_bars failed' }] })).toEqual(['posts.0.checks.0.detail']);
  });
  it.each(['https://www.instagram.com/p/A/?igsh=x', 'http://www.instagram.com/p/A/', 'https://example.com/p/A/', 'https://www.instagram.com/brand/'])(
    'refuses the permalink %s',
    (permalink) => expect(postIssues({ permalink })).toEqual(['posts.0.permalink']),
  );
  it.each([null, '/shots/sample/a.png'])('accepts the thumbnail %s', (thumbnail) => expect(postIssues({ thumbnail })).toEqual([]));
  it.each([
    `http://${BLOB_HOST}/x.webp`,
    'https://other.public.blob.vercel-storage.com/x.webp',
    `https://${BLOB_HOST}.evil.example/x.webp`,
    `https://u@${BLOB_HOST}/x.webp`,
    `https://${BLOB_HOST}:8443/x.webp`,
    `https://${BLOB_HOST}/`,
    'https://scontent.cdninstagram.com/x.jpg',
    '/shots/',
    '',
  ])('refuses the thumbnail %j', (thumbnail) => expect(postIssues({ thumbnail })).toEqual(['posts.0.thumbnail']));
});

describe('hard fails', () => {
  const fail = { dimension: 'trust', name: 'Image and caption agree', result: 'fail', detail: '30% in the image, 20% in the caption.' };
  const capped = { ...withScore('trust', 1), checks: [fail], cap_confirmed_on: '2026-12-24' };
  it('publishes a 1 on Trust with evidence and a confirmation date', () => {
    expect(postIssues(capped)).toEqual([]);
  });
  it('refuses one nobody confirmed', () => {
    expect(postIssues({ ...capped, cap_confirmed_on: undefined })).toEqual(['posts.0.cap_confirmed_on']);
  });
  it('refuses one without a failed check of the same dimension with a detail', () => {
    for (const c of [{ ...fail, detail: undefined }, { ...fail, dimension: 'hook' }, { ...fail, result: 'pass' }]) {
      expect(postIssues({ ...capped, checks: [c] })).toEqual(['posts.0.dimensions.trust.score']);
    }
  });
  it('refuses a confirmation on a post that is not capped', () => {
    expect(postIssues({ cap_confirmed_on: '2026-12-24' })).toEqual(['posts.0.cap_confirmed_on']);
  });
});

describe('industries', () => {
  it('has every key of the shared brand registry', () => {
    expect([...INDUSTRY_KEYS].sort()).toEqual(
      ['beauty', 'ecommerce', 'fashion', 'finance', 'food', 'health', 'home', 'media', 'other', 'outdoor', 'saas', 'travel'],
    );
  });
});
