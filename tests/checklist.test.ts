import { describe, expect, it } from 'vitest';
import { CHECK_COUNT, CHECKS } from '../src/config/checks';
import { CHECKLIST } from '../src/config/checklist';
import { DIMENSION_KEYS, type DimensionKey } from '../src/config/rubric';
import { checklistPrompt } from '../src/lib/checklist-prompt';
import { level, selfScore, type Answer } from '../src/lib/self-score';

const every = (a: Answer): Record<DimensionKey, Answer[]> =>
  Object.fromEntries(DIMENSION_KEYS.map((k) => [k, CHECKS[k].map(() => a)])) as Record<DimensionKey, Answer[]>;

describe('checklist', () => {
  it('asks one question per check, and offers a skip exactly where the rubric does', () => {
    const checks = Object.values(CHECKS).flat();
    expect(Object.keys(CHECKLIST).sort()).toEqual(checks.map((c) => c.name).sort());
    for (const c of checks) expect(Boolean(CHECKLIST[c.name]!.skip), c.name).toBe(/\bSkipped\b/.test(c.passes));
  });
  it('puts every check in the prompt', () => {
    const prompt = checklistPrompt();
    for (const c of Object.values(CHECKS).flat()) expect(prompt).toContain(`${c.name}. Pass:`);
    expect(prompt).toContain(`${CHECK_COUNT}. `);
  });
  it('relies on the ask being the first Call to action check', () => {
    expect(CHECKS.cta[0]!.name).toBe('Clear ask');
  });
});

describe('selfScore', () => {
  it('turns the share of passes into 1 to 5', () => {
    expect(level(['pass', 'pass', 'skip'])).toBe(5);
    expect(level(['pass', 'pass', 'pass', 'fail'])).toBe(4);
    expect(level(['pass', 'fail'])).toBe(3);
    expect(level(['pass', 'fail', 'fail'])).toBe(2);
    expect(level(['fail', 'fail'])).toBe(1);
  });
  it('scores all passes 40 with nothing to fix', () => {
    expect(selfScore(every('pass'))).toMatchObject({ total: 40, band: 'strong', weakest: undefined });
  });
  it('scores no ask 1, whatever the second check says', () => {
    const s = selfScore({ ...every('pass'), cta: ['fail', 'pass'] });
    expect(s).toMatchObject({ total: 36, band: 'strong', weakest: 'cta' });
  });
  it('caps on Trust and names it first, even beside another 1', () => {
    const s = selfScore({ ...every('pass'), hook: ['fail', 'fail'], trust: ['fail', 'fail', 'fail'] });
    expect(s).toMatchObject({ band: 'capped', weakest: 'trust' });
  });
});
