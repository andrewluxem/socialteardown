// Which pages search engines may list. Pages (their robots tag) and
// astro.config.mjs (the sitemap) both ask here, so the two never disagree;
// prelaunch checks that too. Plain Node, so astro.config.mjs can import it.
//
// - Single posts and single days: never. There are dozens of new ones a day,
//   all alike, and a search for them is a search for the Instagram post.
// - Other pages that show scores: once scoring is no longer a draft.
// - A brand: also only with enough posts scored on the final rubric.
// - A season: no scores on it, so the draft does not matter, but it needs
//   enough posts to be worth a visit.
// Links on a noindex page may still be followed.
import type { BoardSource } from './board-source.ts';
import { isDraftVersion, RUBRIC_VERSION } from '../config/rubric.ts';
import { SEASONS } from '../config/seasons.ts';

export const MIN_BRAND_POSTS = 20;
export const MIN_SEASON_POSTS = 8;

/** The part of a board this needs. */
export interface BoardLike {
  date: string;
  rubric_version: string;
  posts: { brand_slug: string }[];
  season_posts?: { season: string; permalink: string }[];
}

const NEVER = [/^\/404(\.html|\/)?$/, /^\/signups-soon\/$/, /^\/signed-up\/$/, /^\/post\//, /^\/scoreboard\/[^/]+\/$/];

export function isIndexable(path: string, boards: BoardLike[], source: BoardSource, rubric: string = RUBRIC_VERSION): boolean {
  if (NEVER.some((re) => re.test(path))) return false;
  const season = SEASONS.find((s) => path === `/${s.slug}/`);
  if (season) {
    const posts = boards.flatMap((b) => b.season_posts ?? []).filter((p) => p.season === season.key);
    return source === 'real' && new Set(posts.map((p) => p.permalink)).size >= MIN_SEASON_POSTS;
  }
  if (path === '/' && source === 'none') return true; // the holding page
  const final = source === 'real' && !isDraftVersion(rubric);
  if (path === '/') {
    const newest = boards.reduce((a, b) => (b.date > a.date ? b : a), boards[0]!);
    return final && !isDraftVersion(newest.rubric_version);
  }
  const brand = /^\/brand\/([^/]+)\/$/.exec(path)?.[1];
  if (brand) {
    const scored = boards.filter((b) => !isDraftVersion(b.rubric_version)).flatMap((b) => b.posts).filter((p) => p.brand_slug === brand);
    return final && scored.length >= MIN_BRAND_POSTS;
  }
  if (/^\/(scoreboard|brands|methodology)\/$/.test(path)) return final;
  return true;
}
