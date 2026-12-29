// What a season page shows, worked out at build from the boards'
// season_posts. Facts only: no score is read here.
import type { Edition, Season } from '../config/seasons';
import type { ScoreboardDay, SeasonPost } from './schemas';
import { mtDate } from './dates';

export interface SeasonView {
  edition: Edition;
  /** Newest first. */
  posts: SeasonPost[];
  brands: number;
  /** Each brand's first post of the season, earliest first. */
  firsts: SeasonPost[];
  offers: SeasonPost[];
}

const time = (p: SeasonPost) => p.posted_at.getTime();

/** The newest edition that has posts, else the newest one, empty. */
export function seasonView(season: Season, boards: Pick<ScoreboardDay, 'season_posts'>[]): SeasonView {
  // By permalink, so a post listed twice counts once.
  const all = [...new Map(boards.flatMap((b) => b.season_posts).filter((p) => p.season === season.key).map((p) => [p.permalink, p])).values()];
  const within = (e: Edition) => all.filter((p) => mtDate(p.posted_at) >= e.from && mtDate(p.posted_at) <= e.to);
  const edition = season.editions.findLast((e) => within(e).length > 0) ?? season.editions.at(-1)!;
  const posts = within(edition).sort((a, b) => time(b) - time(a) || a.brand.localeCompare(b.brand));
  const firsts = [...Map.groupBy([...posts].reverse(), (p) => p.brand_slug).values()].map((list) => list[0]!);
  return { edition, posts, brands: firsts.length, firsts, offers: posts.filter((p) => p.offer) };
}

/** [value, count] pairs, most common first. */
export function tally<T extends string>(values: T[]): [T, number][] {
  return [...Map.groupBy(values, (v) => v)].map(([v, list]): [T, number] => [v, list.length]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
