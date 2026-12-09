import { describe, expect, it } from 'vitest';
import { contrastRatio, parseHex, relativeLuminance } from './contrast';

describe('parseHex', () => {
  it('parses #rrggbb in either case', () => {
    expect(parseHex('#9800FF')).toEqual([152, 0, 255]);
    expect(parseHex('#ff8ce8')).toEqual([255, 140, 232]);
  });

  it('rejects other formats', () => {
    expect(() => parseHex('#fff')).toThrow();
    expect(() => parseHex('rgb(0,0,0)')).toThrow();
  });
});

describe('contrastRatio', () => {
  it('is 21 for black on white and 1 for identical colours', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#9800ff', '#9800ff')).toBeCloseTo(1, 5);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#9800ff', '#ffffff')).toBeCloseTo(contrastRatio('#ffffff', '#9800ff'), 10);
  });

  it('matches known values', () => {
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 5);
    // Logo violet on white: passes AA for text.
    expect(contrastRatio('#9800ff', '#ffffff')).toBeGreaterThan(4.5);
    // #767676 on white is the classic AA threshold colour (about 4.54).
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });
});
