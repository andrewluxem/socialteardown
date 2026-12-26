import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { boardSource, REAL_BOARDS, SAMPLE_BOARDS } from './lib/board-source';
import { pageSchema, scoreboardSchema } from './lib/schemas';

const source = boardSource();

export const collections = {
  pages: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/pages' }),
    schema: pageSchema,
  }),
  scoreboard: defineCollection({
    loader: source === 'none' ? async () => [] : glob({ pattern: '*.md', base: `./${source === 'real' ? REAL_BOARDS : SAMPLE_BOARDS}` }),
    schema: scoreboardSchema,
  }),
};
