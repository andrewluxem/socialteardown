// Build-time access to the daily boards.
import { getCollection } from 'astro:content';
import { isDraftVersion, RUBRIC_VERSION } from '../config/rubric';
import { boardSource } from './board-source';
import { isIndexable } from './indexing';
import type { Post, ScoreboardDay } from './schemas';

/** Every board, newest first. */
export async function getBoards(): Promise<ScoreboardDay[]> {
  const entries = await getCollection('scoreboard');
  for (const e of entries) {
    if (e.id !== e.data.date) throw new Error(`Board file ${e.id}.md has date ${e.data.date}; they must match`);
  }
  return entries.map((e) => e.data).sort((a, b) => b.date.localeCompare(a.date));
}

/** Whether to tell search engines to leave a page out (src/lib/indexing.ts). */
export async function isNoindex(path: string): Promise<boolean> {
  return !isIndexable(path, await getBoards(), boardSource());
}

/** Whether a page says its scores are a draft: the board's rubric or the site's is one. */
export function isDraftBoard(board?: Pick<ScoreboardDay, 'rubric_version'>): boolean {
  return isDraftVersion(RUBRIC_VERSION) || (board !== undefined && isDraftVersion(board.rubric_version));
}

export interface DatedPost {
  post: Post;
  board: ScoreboardDay;
}

export interface BrandPosts {
  slug: string;
  /** Name, industry and handle as of the brand's newest post. */
  brand: string;
  industry: Post['industry'];
  handle: string;
  /** Newest first. */
  posts: DatedPost[];
}

/** Every brand with a scored post, by name. */
export function groupByBrand(boards: ScoreboardDay[]): BrandPosts[] {
  const map = new Map<string, DatedPost[]>();
  for (const board of boards) for (const post of board.posts) map.set(post.brand_slug, [...(map.get(post.brand_slug) ?? []), { post, board }]);
  return [...map]
    .map(([slug, list]) => {
      const posts = list.sort((a, b) => b.post.posted_at.getTime() - a.post.posted_at.getTime());
      const { brand, industry, handle } = posts[0]!.post;
      return { slug, brand, industry, handle, posts };
    })
    .sort((a, b) => a.brand.localeCompare(b.brand));
}
