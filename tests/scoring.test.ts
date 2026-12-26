import { describe, expect, it } from 'vitest';
import { band, bandFor, bestAndWorst, isCapped, lowestDimension, rank, total } from '../src/lib/scoring';
import { dims, makePost } from './helpers';

describe('total', () => {
  it('is the sum of the 8 dimension scores', () => {
    expect(total({ dimensions: dims(3) })).toBe(24);
    expect(total({ dimensions: dims(5) })).toBe(40);
    expect(total({ dimensions: dims(1) })).toBe(8);
    expect(total({ dimensions: dims(4, { hook: 2, technical_hygiene: 1 }) })).toBe(27);
  });
});

describe('isCapped', () => {
  it('caps when trust is 1', () => {
    expect(isCapped({ dimensions: dims(5, { trust: 1 }) })).toBe(true);
  });
  it('caps when technical_hygiene is 1', () => {
    expect(isCapped({ dimensions: dims(5, { technical_hygiene: 1 }) })).toBe(true);
  });
  it('does not cap when trust and technical_hygiene are both 2 or higher', () => {
    expect(isCapped({ dimensions: dims(2) })).toBe(false);
    expect(isCapped({ dimensions: dims(5, { trust: 2, technical_hygiene: 2 }) })).toBe(false);
  });
  it('does not cap for a 1 on any other dimension', () => {
    expect(isCapped({ dimensions: dims(4, { cta: 1, hook: 1 }) })).toBe(false);
  });
});

describe('band thresholds', () => {
  it('23 is weak, 24 is solid', () => {
    expect(bandFor(23, false)).toBe('weak');
    expect(bandFor(24, false)).toBe('solid');
  });
  it('32 is solid, 33 is strong', () => {
    expect(bandFor(32, false)).toBe('solid');
    expect(bandFor(33, false)).toBe('strong');
  });
  it('capped overrides any total', () => {
    expect(bandFor(39, true)).toBe('capped');
    expect(band({ dimensions: dims(5, { trust: 1 }) })).toBe('capped');
  });
  it('derives band from real dimension totals', () => {
    expect(band({ dimensions: dims(3, { cta: 2 }) })).toBe('weak'); // 23
    expect(band({ dimensions: dims(3) })).toBe('solid'); // 24
    expect(band({ dimensions: dims(4) })).toBe('solid'); // 32
    expect(band({ dimensions: dims(4, { cta: 5 }) })).toBe('strong'); // 33
  });
});

describe('rank', () => {
  it('puts every capped post after every non-capped post', () => {
    const highCapped = makePost({ dimensions: dims(5, { technical_hygiene: 1 }) }); // 36, capped
    const low = makePost({ dimensions: dims(2) }); // 16
    const mid = makePost({ dimensions: dims(3) }); // 24
    const lowCapped = makePost({ dimensions: dims(3, { trust: 1 }) }); // 22, capped
    const ranked = rank([highCapped, low, lowCapped, mid]).map((s) => s.post.id);
    expect(ranked).toEqual([mid.id, low.id, highCapped.id, lowCapped.id]);
  });
  it('orders by total descending within each group', () => {
    const a = makePost({ dimensions: dims(4) });
    const b = makePost({ dimensions: dims(5) });
    expect(rank([a, b]).map((s) => s.total)).toEqual([40, 32]);
  });
});

describe('bestAndWorst', () => {
  it('best is the top uncapped post; worst is the first capped one', () => {
    const best = makePost({ dimensions: dims(4) });
    const low = makePost({ dimensions: dims(2) });
    const capped = makePost({ dimensions: dims(5, { technical_hygiene: 1 }) });
    const r = bestAndWorst([low, capped, best]);
    expect(r.best?.post.id).toBe(best.id);
    expect(r.worst?.post.id).toBe(capped.id);
  });
  it('falls back to the lowest total when nothing is capped', () => {
    const hi = makePost({ dimensions: dims(4) });
    const lo = makePost({ dimensions: dims(2) });
    expect(bestAndWorst([lo, hi]).worst?.post.id).toBe(lo.id);
  });
  it('never names one post as both, and has no best when every post is capped', () => {
    expect(bestAndWorst([makePost({ dimensions: dims(3) })]).worst).toBeUndefined();
    const r = bestAndWorst([makePost({ dimensions: dims(3, { trust: 1 }) })]);
    expect(r.best).toBeUndefined();
    expect(r.worst).toBeDefined();
  });
});

describe('lowestDimension', () => {
  it('returns the lowest-scoring dimension, ties in rubric order', () => {
    expect(lowestDimension({ dimensions: dims(4, { cta: 2 }) })).toBe('cta');
    expect(lowestDimension({ dimensions: dims(3) })).toBe('hook');
  });
});
