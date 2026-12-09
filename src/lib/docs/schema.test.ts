import { describe, expect, it } from 'vitest';
import { compareDocs, docSchema } from './schema';

const base = { board: 'snips', page: 'pinout', repo: 'o/r', ref: 'v1' };

describe('docSchema', () => {
  it('requires a title and defaults order', () => {
    expect(docSchema.safeParse(base).success).toBe(false);
    expect(docSchema.parse({ ...base, title: 'Pinout' }).order).toBe(100);
  });
});

describe('compareDocs', () => {
  it('puts the overview first, then sorts by order and title', () => {
    const pages = [
      { page: 'wiring', order: 2, title: 'Wiring' },
      { page: 'pinout', order: 1, title: 'Pinout' },
      { page: '', order: 50, title: 'Overview' },
      { page: 'firmware', order: 2, title: 'Firmware' },
    ];
    expect([...pages].sort(compareDocs).map((p) => p.page)).toEqual(['', 'pinout', 'firmware', 'wiring']);
  });
});
