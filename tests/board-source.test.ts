import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { boardSource, REAL_BOARDS } from '../src/lib/board-source';

describe('boardSource', () => {
  it('never shows samples on production', () => {
    const root = mkdtempSync(join(tmpdir(), 'boards-'));
    expect(boardSource(root, 'production')).toBe('none');
    expect(boardSource(root, 'preview')).toBe('sample');
    expect(boardSource(root, '')).toBe('sample');
  });
  it('uses real boards everywhere once there is one', () => {
    const root = mkdtempSync(join(tmpdir(), 'boards-'));
    mkdirSync(join(root, REAL_BOARDS), { recursive: true });
    expect(boardSource(root, 'production')).toBe('none');
    writeFileSync(join(root, REAL_BOARDS, '2026-12-23.md'), '');
    expect(boardSource(root, 'production')).toBe('real');
    expect(boardSource(root, 'preview')).toBe('real');
  });
});
