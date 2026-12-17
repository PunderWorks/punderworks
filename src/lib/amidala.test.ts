import { describe, expect, it } from 'vitest';
import { AMIDALA_DESCRIPTION, AMIDALA_SHARE_ALT, allOpen, nextTabIndex, pickThemedSrc } from './amidala';
import { MAX_DESCRIPTION } from './share';

describe('Amidala metadata constants', () => {
  it('keeps description within MAX_DESCRIPTION and non-empty', () => {
    expect(AMIDALA_DESCRIPTION.length).toBeGreaterThan(0);
    expect(AMIDALA_DESCRIPTION.length).toBeLessThanOrEqual(MAX_DESCRIPTION);
    expect(AMIDALA_SHARE_ALT.length).toBeGreaterThan(0);
  });
});

describe('nextTabIndex', () => {
  it('steps forward and wraps on ArrowRight', () => {
    expect(nextTabIndex(0, 4, 'ArrowRight')).toBe(1);
    expect(nextTabIndex(3, 4, 'ArrowRight')).toBe(0);
  });

  it('steps backward and wraps on ArrowLeft', () => {
    expect(nextTabIndex(2, 4, 'ArrowLeft')).toBe(1);
    expect(nextTabIndex(0, 4, 'ArrowLeft')).toBe(3);
  });

  it('jumps to Home and End', () => {
    expect(nextTabIndex(2, 4, 'Home')).toBe(0);
    expect(nextTabIndex(0, 4, 'End')).toBe(3);
  });

  it('returns null for unhandled keys or empty tablists', () => {
    expect(nextTabIndex(0, 4, 'Enter')).toBeNull();
    expect(nextTabIndex(0, 0, 'ArrowRight')).toBeNull();
    expect(nextTabIndex(0, -1, 'Home')).toBeNull();
  });
});

describe('allOpen', () => {
  it('returns true only when non-empty and all items are open', () => {
    expect(allOpen([true, true, true])).toBe(true);
    expect(allOpen([true, false, true])).toBe(false);
    expect(allOpen([])).toBe(false);
  });
});

describe('pickThemedSrc', () => {
  it('picks light or dark source for the active theme', () => {
    expect(pickThemedSrc('light', '/dark.webp', '/light.webp')).toBe('/light.webp');
    expect(pickThemedSrc('dark', '/dark.webp', '/light.webp')).toBe('/dark.webp');
    expect(pickThemedSrc(undefined, '/dark.webp', '/light.webp')).toBe('/dark.webp');
  });

  it('falls back to the available variant when one is missing', () => {
    expect(pickThemedSrc('light', '/dark.webp', null)).toBe('/dark.webp');
    expect(pickThemedSrc('dark', null, '/light.webp')).toBe('/light.webp');
    expect(pickThemedSrc('dark', null, null)).toBeNull();
  });
});
