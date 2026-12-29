import { describe, expect, it } from 'vitest';
import { SEASONS } from '../src/config/seasons';
import { scoreboardSchema, seasonPostSchema } from '../src/lib/schemas';
import { seasonView, tally } from '../src/lib/season-stats';
import { frontmatter } from './helpers';

const raw = (over: object = {}) => ({
  season: 'valentines-day',
  brand: 'Nike',
  brand_slug: 'nike',
  industry: 'fashion',
  format: 'reel',
  posted_at: '2027-01-20T18:00:00Z',
  permalink: 'https://www.instagram.com/reel/AAA/',
  caption_first_line: 'Be mine',
  ...over,
});
const post = (over: object = {}) => seasonPostSchema.parse(raw(over));
const valentines = SEASONS[0]!;

describe('season posts', () => {
  it('refuses an unknown season and anything that is not on the list, such as a score', () => {
    expect(seasonPostSchema.safeParse(raw({ season: 'arbor-day' })).success).toBe(false);
    expect(seasonPostSchema.safeParse(raw({ score: 30 })).success).toBe(false);
  });
  it('must be posted on the board\'s own day', () => {
    const day = frontmatter('fixtures/scoreboard/2026-12-23.md') as object;
    expect(scoreboardSchema.safeParse({ ...day, season_posts: [raw({ posted_at: '2026-12-23T18:00:00Z' })] }).success).toBe(true);
    expect(scoreboardSchema.safeParse({ ...day, season_posts: [raw()] }).success).toBe(false);
  });
  it('counts a post once, finds each brand\'s first and leaves out other dates', () => {
    const view = seasonView(valentines, [
      { season_posts: [post({ offer: '20% off' }), post({ offer: '20% off' })] },
      { season_posts: [post({ permalink: 'https://www.instagram.com/p/BBB/', posted_at: '2027-01-10T18:00:00Z' })] },
      { season_posts: [post({ permalink: 'https://www.instagram.com/p/CCC/', posted_at: '2027-03-01T18:00:00Z' })] },
    ]);
    expect(view.posts.map((p) => p.permalink.at(-2))).toEqual(['A', 'B']);
    expect(view.firsts.map((p) => p.permalink.at(-2))).toEqual(['B']);
    expect([view.brands, view.offers.length, view.edition.year]).toEqual([1, 1, 2027]);
  });
  it('keeps the newest edition when there is nothing yet, and tallies by count', () => {
    expect(seasonView(valentines, [])).toMatchObject({ posts: [], brands: 0, edition: { year: 2027 } });
    expect(tally(['a', 'b', 'b'])).toEqual([['b', 2], ['a', 1]]);
  });
});
