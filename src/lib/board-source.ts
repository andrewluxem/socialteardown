// Where boards are read from. Real boards live in src/content/scoreboard/. Until
// the first one lands, every build except Vercel production shows the made-up
// boards in fixtures/scoreboard/, labelled as samples; production shows the
// holding page. Plain Node, so astro.config.mjs can import it.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const REAL_BOARDS = 'src/content/scoreboard';
export const SAMPLE_BOARDS = 'fixtures/scoreboard';

export type BoardSource = 'real' | 'sample' | 'none';

export function boardSource(root: string = process.cwd(), vercelEnv: string | undefined = process.env.VERCEL_ENV): BoardSource {
  const dir = join(root, REAL_BOARDS);
  if (existsSync(dir) && readdirSync(dir).some((f) => f.endsWith('.md'))) return 'real';
  return vercelEnv === 'production' ? 'none' : 'sample';
}
