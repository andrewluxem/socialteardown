// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { RUBRIC_VERSION, isDraftVersion } from './src/config/rubric.ts';
import { SITE } from './src/config/site.ts';
import { boardSource } from './src/lib/board-source.ts';

// Noindex pages stay out of the sitemap: the utility pages, and every board
// page (the home page too, once it shows a board) while scoring is a draft.
const hidden = ['/signups-soon/', '/signed-up/'];
const boardPages = /^\/(scoreboard|post|brand|brands|methodology)\//;
const boards = boardSource();
const draft = isDraftVersion(RUBRIC_VERSION) || boards === 'sample';
const isHidden = (/** @type {string} */ path) =>
  hidden.includes(path) || (draft && (boardPages.test(path) || (path === '/' && boards !== 'none')));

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
      filter: (page) => !isHidden(new URL(page).pathname),
    }),
  ],
});
