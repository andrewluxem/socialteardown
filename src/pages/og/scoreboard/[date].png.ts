import type { APIRoute, GetStaticPaths } from 'astro';
import { TOTAL_MAX } from '../../../config/rubric';
import { getBoards } from '../../../lib/boards';
import { formatLong } from '../../../lib/dates';
import { pngResponse, renderOgPng } from '../../../lib/og';
import { average, total } from '../../../lib/scoring';
import type { ScoreboardDay } from '../../../lib/schemas';

export const getStaticPaths = (async () =>
  (await getBoards()).map((board) => ({ params: { date: board.date }, props: { board } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ board: ScoreboardDay }> = async ({ props: { board } }) =>
  pngResponse(
    await renderOgPng({
      eyebrow: formatLong(board.date),
      headline: [{ text: `${board.posts.length} brand ${board.posts.length === 1 ? 'post' : 'posts'},` }, { text: 'scored', accent: true }],
      stat: `${average(board.posts.map(total)).toFixed(1)}/${TOTAL_MAX} average`,
    }),
  );
