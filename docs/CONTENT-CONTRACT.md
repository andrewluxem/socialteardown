# Board data format

One file per posting day: `src/content/scoreboard/<date>.md`, YAML frontmatter only. The site's schema is `src/lib/schemas.ts`; a file that breaks it fails the build. Unknown fields are refused everywhere, so nothing private can ride in.

`<date>` is the day the posts were published, in America/Denver, and must match the file name.

## Example

```yaml
---
date: 2026-12-25
generated_at: 2026-12-26T11:05:00Z
rubric_version: "1.0-draft"
panel_size: 78
posts:
  - id: 2026-12-25-example-brand-1
    brand: Example Brand
    brand_slug: example-brand
    industry: fashion
    handle: examplebrand
    format: reel
    posted_at: 2026-12-25T18:00:00Z
    permalink: https://www.instagram.com/p/ABC123xyz_-/
    caption_first_line: "The wool coat is back, in four colors."
    thumbnail: https://<blob host>/shots/2026-12-25/2026-12-25-example-brand-1.webp
    dimensions:
      hook: { score: 5, note: "Both checks pass.", source: judgment }
      clarity: { score: 5, note: "...", source: judgment }
      visual_hierarchy: { score: 3, note: "...", source: judgment }
      copy_voice: { score: 5, note: "...", source: both }
      cta: { score: 1, note: "The post asks for nothing.", source: judgment }
      brand_recognizability: { score: 3, note: "...", source: both }
      trust: { score: 5, note: "...", source: judgment }
      technical_hygiene: { score: 5, note: "...", source: judgment }
    checks:
      - { dimension: hook, name: Specific image, result: pass, detail: "The image names the coat and its price." }
      - { dimension: cta, name: Clear ask, result: fail, detail: "No ask in the image or caption." }
held:
  - { brand: Another Brand, brand_slug: another-brand }
not_scored:
  - { brand: Example Brand, brand_slug: example-brand, permalink: "https://www.instagram.com/p/DEF456/", reason: daily_cap }
not_collected:
  - { brand: Third Brand, brand_slug: third-brand }
---
```

## Board

| Field | Rule |
|---|---|
| `date` | `YYYY-MM-DD`, equal to the file name |
| `generated_at` | ISO 8601 time with a zone |
| `rubric_version` | `1.0-draft` or `1.0`. A new board must match `RUBRIC_VERSION` in `src/config/rubric.ts`. A draft board is noindex and labelled draft scoring |
| `panel_size` | How many brands were checked that day, whether or not they posted |
| `posts` | Scored posts, at least one, any order. A day with none is not published |
| `held` | One entry per post waiting for a person, such as an unconfirmed hard fail. No reason field: the site says only "Score held for review", so an unconfirmed claim about a brand is never public |
| `not_scored` | Posts left out on purpose. `reason` is `daily_cap` or `incomplete_capture`; the site has the wording |
| `not_collected` | Brands whose posts could not be read that day |

`season_posts` (optional) lists the day's posts that belong to a retail season, scored or not, for the season's page. Each has `season` (a key in `src/config/seasons.ts`), `brand`, `brand_slug`, `industry`, `format`, `posted_at`, `permalink`, `caption_first_line` and, when the caption names one, `offer` in the caption's own words (up to 60 characters). It never carries a score. A held post is left out until it is released.

`held`, `not_scored` and `not_collected` may be left out when empty. Posts the brand did not write (collabs) are left out of the file.

## Post

| Field | Rule |
|---|---|
| `id` | `<date>-<brand_slug>-<n>`, n by post time from 1. It is the page address, so it never changes once published |
| `brand`, `brand_slug`, `industry` | From the shared registry. Industry keys are in `src/config/industries.ts` |
| `handle` | The brand's Instagram handle, no @ |
| `format` | `image`, `carousel` or `reel` |
| `posted_at` | ISO 8601 with a zone; must fall on `date` in Mountain Time |
| `permalink` | `https://www.instagram.com/p/<code>/` or `/reel/<code>/`, no query string |
| `caption_first_line` | One line, at most 200 characters (cut longer ones at a word, ending with …). `""` when there is no caption. Other people's handles are already masked |
| `thumbnail` | URL on the site's Blob store (`src/config/blob.ts`), or `null` for a text-only card |
| `dimensions` | Exactly the eight keys above, each `score` 1 to 5, a `note`, and `source`: `check` (code), `judgment`, or `both` |
| `checks` | In codebook order: `dimension`, public `name`, `result` (`pass`, `fail`, `unverified`), optional one-line `detail`. Leave out checks that do not apply |
| `cap_confirmed_on` | Required when `trust` or `technical_hygiene` is 1, and refused otherwise: the date a person confirmed it. That dimension also needs a failed check with a `detail` |
| `correction` | Optional, when a published score changes: `date` and `note` |

A post with any dimension that could not be scored is not in `posts`; it goes in `not_scored` as `incomplete_capture`.

## Not stored

- Totals, bands and ranks. The site derives them (`src/lib/scoring.ts`): 33 and up Strong, 24 to 32 Solid, under 24 Weak, Capped for a 1 on Trust or Technical hygiene.
- Likes, comments and views, the full caption, slides, video, and anything about individual users.

## Public wording

`note`, `detail` and check `name` are shown as written. They never contain a raw check id (the schema refuses them), the name of a vendor or tool, or the handle of anyone but a brand on the panel. Check names are the ones in `src/config/checks.ts`.
