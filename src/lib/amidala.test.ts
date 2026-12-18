import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  AMIDALA_DESCRIPTION,
  AMIDALA_SHARE_ALT,
  FEATURE_LIST,
  GEAR,
  HERO_SHOT,
  SHOT_NAMES,
  SHOWCASES,
  TILES,
  demoLink,
  pickThemedSrc,
} from './amidala';
import { MAX_DESCRIPTION } from './share';

const DEMO = 'https://punderworks.github.io/Amidala/demo/';
const shots = [HERO_SHOT, ...SHOWCASES, ...TILES];

describe('Amidala metadata', () => {
  it('keeps the description within MAX_DESCRIPTION', () => {
    expect(AMIDALA_DESCRIPTION.length).toBeGreaterThan(0);
    expect(AMIDALA_DESCRIPTION.length).toBeLessThanOrEqual(MAX_DESCRIPTION);
    expect(AMIDALA_SHARE_ALT.length).toBeGreaterThan(0);
  });
});

describe('Amidala screenshots', () => {
  it('has a dark and a light file for every shot name', () => {
    for (const name of SHOT_NAMES) {
      for (const theme of ['dark', 'light']) {
        const url = new URL(`../assets/amidala/${name}-${theme}.png`, import.meta.url);
        expect(existsSync(fileURLToPath(url)), `${name}-${theme}.png`).toBe(true);
      }
    }
  });

  it('shows each screenshot once, and uses them all', () => {
    expect(shots.map((s) => s.shot).sort()).toEqual([...SHOT_NAMES].sort());
  });

  it('gives every screenshot alt text and a demo path that resolves inside the demo', () => {
    for (const s of shots) {
      expect(s.alt.length, s.shot).toBeGreaterThan(20);
      expect(demoLink(DEMO, s.demoPath).startsWith(DEMO), s.shot).toBe(true);
    }
  });
});

describe('Amidala copy', () => {
  it('gives showcases distinct anchors and at most three points', () => {
    const ids = SHOWCASES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SHOWCASES) {
      expect(s.id).toMatch(/^[a-z][a-z-]*$/);
      expect(s.points.length, s.id).toBeLessThanOrEqual(3);
    }
  });

  it('keeps showcase and tile text short', () => {
    for (const s of [...SHOWCASES, ...TILES]) {
      expect(s.text.split(/\s+/).length, s.title).toBeLessThanOrEqual(30);
    }
  });

  it('has no empty groups', () => {
    for (const group of [...GEAR, ...FEATURE_LIST]) {
      expect(group.items.length, group.title).toBeGreaterThan(0);
    }
  });
});

describe('demoLink', () => {
  it('resolves a path inside the demo', () => {
    expect(demoLink(DEMO, 'sequences/')).toBe(`${DEMO}sequences/`);
    expect(demoLink(DEMO, 'power/circuit?c=1')).toBe(`${DEMO}power/circuit?c=1`);
  });

  it('rejects absolute paths and URLs, which would leave the demo', () => {
    expect(() => demoLink(DEMO, '/sequences/')).toThrow(/relative/);
    expect(() => demoLink(DEMO, 'https://example.com/')).toThrow(/relative/);
  });
});

describe('pickThemedSrc', () => {
  it('picks the light or dark source for the active theme', () => {
    expect(pickThemedSrc('light', '/dark.webp', '/light.webp')).toBe('/light.webp');
    expect(pickThemedSrc('dark', '/dark.webp', '/light.webp')).toBe('/dark.webp');
    expect(pickThemedSrc(undefined, '/dark.webp', '/light.webp')).toBe('/dark.webp');
  });

  it('falls back to the other source when one is missing', () => {
    expect(pickThemedSrc('light', '/dark.webp', null)).toBe('/dark.webp');
    expect(pickThemedSrc('dark', null, '/light.webp')).toBe('/light.webp');
    expect(pickThemedSrc('dark', null, null)).toBeNull();
  });
});
