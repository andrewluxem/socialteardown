import { describe, expect, it } from 'vitest';
import { checkSitemap } from '../scripts/prelaunch-rules';
import { isIndexable, MIN_BRAND_POSTS, MIN_SEASON_POSTS, type BoardLike } from '../src/lib/indexing';

const board = (date: string, rubric_version: string, brand: string, n: number, season = 0): BoardLike => ({
  date,
  rubric_version,
  posts: Array.from({ length: n }, () => ({ brand_slug: brand })),
  season_posts: Array.from({ length: season }, (_, i) => ({ season: 'valentines-day', permalink: `https://www.instagram.com/p/${date}${i}/` })),
});
const SEASON = '/valentines-day-instagram-posts/';
const final = [board('2027-01-20', '1.0', 'nike', MIN_BRAND_POSTS)];
const draft = [board('2027-01-20', '1.0-draft', 'nike', 50)];

describe('isIndexable', () => {
  it('never lists single posts, single days or utility pages', () => {
    for (const p of ['/post/2027-01-20-nike-1/', '/scoreboard/2027-01-20/', '/404/', '/404.html', '/signed-up/', '/signups-soon/']) {
      expect(isIndexable(p, final, 'real', '1.0'), p).toBe(false);
    }
  });
  it('hides pages with scores while the rubric is a draft, and opens them after', () => {
    for (const p of ['/', '/scoreboard/', '/brands/', '/brand/nike/', '/methodology/']) {
      expect(isIndexable(p, draft, 'real', '1.0-draft'), p).toBe(false);
      expect(isIndexable(p, final, 'real', '1.0'), p).toBe(true);
      expect(isIndexable(p, final, 'sample', '1.0'), p).toBe(false);
    }
  });
  it('keeps the home page hidden while its newest board is a draft one', () => {
    expect(isIndexable('/', [...final, board('2027-01-21', '1.0-draft', 'nike', 1)], 'real', '1.0')).toBe(false);
  });
  it('opens a brand only at enough posts scored on a final rubric', () => {
    const few = [board('2027-01-20', '1.0', 'nike', MIN_BRAND_POSTS - 1), ...draft];
    expect(isIndexable('/brand/nike/', few, 'real', '1.0')).toBe(false);
  });
  it('opens a season at enough different posts, draft or not', () => {
    expect(isIndexable(SEASON, [board('2027-01-20', '1.0-draft', 'nike', 1, MIN_SEASON_POSTS)], 'real')).toBe(true);
    const twice = board('2027-01-20', '1.0-draft', 'nike', 1, MIN_SEASON_POSTS - 1);
    expect(isIndexable(SEASON, [twice, twice], 'real')).toBe(false);
    expect(isIndexable(SEASON, [], 'none')).toBe(false);
  });
  it('lists pages without scores, and the holding page', () => {
    expect(isIndexable('/instagram-post-checklist/', draft, 'real')).toBe(true);
    expect(isIndexable('/watchlist/', draft, 'real')).toBe(true);
    expect(isIndexable('/', [], 'none')).toBe(true);
  });
});

describe('checkSitemap', () => {
  const page = (path: string, noindex = false) => ({ path, html: noindex ? '<meta name="robots" content="noindex">' : '' });
  const map = '<urlset><url><loc>https://x.com/a/</loc></url><url><loc>https://x.com/</loc></url></urlset>';
  it('passes when both agree and names each page that differs', () => {
    expect(checkSitemap([page('index.html'), page('a/index.html'), page('b/index.html', true)], map, 'https://x.com')).toEqual([]);
    expect(checkSitemap([page('a/index.html', true), page('b/index.html')], map, 'https://x.com')).toHaveLength(2);
    expect(checkSitemap([], undefined, 'https://x.com')).toHaveLength(1);
  });
});
