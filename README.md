# Social Teardown

The public site for [socialteardown.com](https://www.socialteardown.com). It shows
a daily board of retail brands' Instagram posts, scored on a public rubric. Until the first real
board lands, production shows a "launching soon" holding page.

Seeded from the sibling email teardown site, so the stack and tokens match it.

Static Astro site. No client framework. Every page reads fine with JavaScript off.

## Brand

Brand files are in `src/assets/brand/` (see `BRAND.md` there): Anton (license in
`Anton-OFL.txt`), ground `#121214`, ink `#F4F4F2`, muted `#9A9AA0`, accent `#D9622B` for the
slash. The header uses `wordmark-on-dark.svg` (the header is a dark surface) and the footer uses
`wordmark-on-light.svg`. Site icons and the default Open Graph card are in `public/`; the card's
master is `src/assets/brand/og-default.svg`. `src/styles/tokens.css` maps the brand colors to the
site tokens.

## Analytics and third-party scripts

Vercel Web Analytics is the only analytics. It is rendered once, in `src/layouts/Base.astro`,
and loads its script from the site's own `/_vercel/insights/` path. No other analytics or
third-party scripts are allowed. `npm run prelaunch` fails if any built page has a
`<script src>` pointing anywhere but the site itself.

## Site config

`src/config/site.ts` holds the site URL (`https://www.socialteardown.com`), contact address,
email provider and indexing switch. `astro.config.mjs`, every page, the footer, the privacy page,
robots.txt, OG images and the prelaunch check read from it. Markdown pages use `{contactEmail}`
and `{emailProvider}` tokens, filled in from the config at build.

## Open Graph images

Every page uses the static `public/og-default.png` unless it passes its own `ogImage`.
`src/lib/og.ts` renders 1200x630 cards at build time (satori + resvg, Anton and IBM Plex Mono); each
board gets one at `/og/scoreboard/<date>.png`.

## Boards

One file per posting day in `src/content/scoreboard/<date>.md`; the format is in
[docs/CONTENT-CONTRACT.md](docs/CONTENT-CONTRACT.md) and enforced by `src/lib/schemas.ts`. Totals,
bands and ranks are worked out at build (`src/lib/scoring.ts`), never stored.

| Page | What it shows |
|---|---|
| `/` | The newest board |
| `/scoreboard/`, `/scoreboard/<date>/` | Every board, one board |
| `/post/<id>/` | A post's scorecard |
| `/brands/`, `/brand/<slug>/` | Brands with a scored post, one brand's averages and posts |
| `/methodology/` | The rubric and its checks (`src/config/checks.ts`) |

**Sample data.** With no real board, every build except Vercel production uses the made-up boards
in `fixtures/scoreboard/` and says so in a strip above the header. Production never shows them
(`src/lib/board-source.ts`). The first real file switches every build over.

**Search.** `src/lib/indexing.ts` decides which pages search engines may list, for the robots tag and
the sitemap alike. Single posts and single days never are. A brand is once 20 of its posts have
scores from a final rubric. A season page is once it has 8 posts.

**Build cache.** `npm run build` passes `--force`. Vercel keeps Astro's content cache between builds, and
without it a new field in `src/lib/schemas.ts` is missing from boards already in the cache.

**Free pages.** `/instagram-post-checklist/` turns the rubric's checks into a form scored in the
browser (`src/config/checklist.ts`, `src/lib/self-score.ts`). `/valentines-day-instagram-posts/` lists
a season's posts from the boards' `season_posts`; it shows no scores, and seasons are defined in
`src/config/seasons.ts`.

**Draft scoring.** While `RUBRIC_VERSION` in `src/config/rubric.ts` contains `-draft`, every page
with scores, the home page included, is labeled draft scoring, noindex and out of the sitemap. Setting it
to `1.0` ends that for new boards; a board file that says `1.0-draft` keeps its label.

**Thumbnails** load only from the site's Blob store (`src/config/blob.ts`, also in the CSP).

## Signups

The signup forms post to `PUBLIC_SIGNUP_ENDPOINT`. While it is unset they show "Signups open
soon" and nothing is sent.

## Watchlist waitlist

`/watchlist/` collects waitlist signups for the paid plan. The price, the founding-rate note and
the field labels are in `src/config/watchlist.ts`.

The form posts to the `socialteardown-signup` Supabase edge function
(`supabase/functions/socialteardown-signup/`), which writes `socialteardown_signups`
(`supabase/migrations/`). Both live in the shared content-pipeline project
(`fpqyuzkrshokqxtjtffi`), apart from Inbox Teardown's table, and every row has
`list = 'social-watchlist'`. `PUBLIC_SIGNUP_ENDPOINT` is
`https://fpqyuzkrshokqxtjtffi.supabase.co/functions/v1/socialteardown-signup`, and that origin is
the one `form-action` allows in `vercel.json`.

Deploy the function with `supabase functions deploy socialteardown-signup --no-verify-jwt` and
apply migrations before any function change that needs them.

## Commands

Requires Node 22+.

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at http://localhost:4321 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm test` | Vitest unit tests |
| `npm run check` | `astro check` type and template diagnostics |
| `npm run prelaunch` | Launch gate over `src/` and `dist/` (run after build). Reports every failure, exits 1 if any rule fails |
| `npm run csp:hashes` | Compare inline script hashes in `dist/` with the CSP in `vercel.json` (`-- --write` adds missing ones) |
| `npm run screenshots` | Playwright screenshots into `docs/screenshots/` (run after build; first time: `npx playwright install chromium`) |

## Pre-launch checklist

`npm run build && npm run prelaunch` is the checklist. It fails on:

- any third-party `<script src>` (only the site itself and Vercel's `/_vercel/insights/` path are allowed)
- an inline script the `vercel.json` CSP does not allow
- any `TODO(andrew)` in `src/`
- bracketed placeholders such as `[EMAIL PROVIDER]` in built pages
- `/privacy/` missing from the build
- `PUBLIC_SIGNUP_ENDPOINT` unset at build time (set it in the Vercel project env)
- robots.txt blocking everything (set `allowIndexing: true` in `src/config/site.ts`)
- an indexable page without an `og:image`, or one pointing at a file that isn't built
- a footer missing the contact address

Not covered by the check:

- [ ] Enable Web Analytics for the project in the Vercel dashboard (the script 404s until it is enabled).
- [ ] After the first Vercel deploy, add the deployed analytics script's hash to `script-src` in
      `vercel.json` (`npm run csp:hashes` explains why it differs from a local build).
