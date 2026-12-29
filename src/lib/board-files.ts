// The board files, read without Astro, for astro.config.mjs. Pages use
// src/lib/boards.ts, which also validates them.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { REAL_BOARDS, SAMPLE_BOARDS, type BoardSource } from './board-source.ts';
import type { BoardLike } from './indexing.ts';

export function readBoardFiles(source: BoardSource, root: string = process.cwd()): BoardLike[] {
  if (source === 'none') return [];
  const dir = join(root, source === 'real' ? REAL_BOARDS : SAMPLE_BOARDS);
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => parse(readFileSync(join(dir, f), 'utf8').split(/^---$/m)[1] ?? '') as BoardLike);
}
