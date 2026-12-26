// Made-up thumbnails for the sample boards in fixtures/scoreboard/. Builds
// nothing once real boards exist or on production.
import type { APIRoute, GetStaticPaths } from 'astro';
import { boardSource } from '../../../lib/board-source';
import { getBoards } from '../../../lib/boards';
import { pngResponse, renderSampleShot } from '../../../lib/og';
import type { Post } from '../../../lib/schemas';

export const getStaticPaths = (async () => {
  if (boardSource() !== 'sample') return [];
  return (await getBoards()).flatMap((b) => b.posts.filter((p) => p.thumbnail).map((post) => ({ params: { id: post.id }, props: { post } })));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = async ({ props: { post } }) => pngResponse(await renderSampleShot(post.brand, post.id));
