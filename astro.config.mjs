// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { SITE } from './src/config/site.ts';
import { readBoardFiles } from './src/lib/board-files.ts';
import { boardSource } from './src/lib/board-source.ts';
import { isIndexable } from './src/lib/indexing.ts';

// Noindex pages stay out of the sitemap.
const source = boardSource();
const boards = readBoardFiles(source);

export default defineConfig({
  site: SITE.siteUrl,
  output: 'static',
  // Every page is prerendered; the adapter writes Vercel's Build Output and
  // vercel.json still sets the headers.
  adapter: vercel(),
  trailingSlash: 'always',
  // Straight quotes in markdown pages, as in every .astro page, and no
  // -- or --- turned into dashes.
  markdown: { smartypants: false },
  vite: {
    // OG image tooling runs only at build time; let Node load it as-is
    // (resvg ships a native addon and satori relies on CommonJS globals).
    ssr: { external: ['satori', '@resvg/resvg-js'] },
  },
  integrations: [
    sitemap({
      filter: (page) => isIndexable(new URL(page).pathname, boards, source),
    }),
  ],
});
