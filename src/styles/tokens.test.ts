import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../lib/contrast';

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

type Mode = 'light' | 'dark';

function readTokens(source: string): Record<Mode, Map<string, string>> {
  const modes = { light: new Map<string, string>(), dark: new Map<string, string>() };
  const re = /(--[\w-]+):\s*light-dark\(\s*(#[0-9a-f]{6})\s*,\s*(#[0-9a-f]{6})\s*\)/gi;
  for (const [, name, light, dark] of source.matchAll(re)) {
    if (!name || !light || !dark) continue;
    modes.light.set(name, light);
    modes.dark.set(name, dark);
  }
  return modes;
}

const tokens = readTokens(css);

// WCAG AA: 4.5:1 for body text, 3:1 for large text and UI parts (focus rings, borders that matter).
const TEXT = 4.5;
const UI = 3;

const pairs: Array<[fg: string, bg: string, min: number]> = [
  ['--color-ink', '--color-bg', TEXT],
  ['--color-ink', '--color-surface', TEXT],
  ['--color-ink', '--color-tint', TEXT],
  ['--color-muted', '--color-bg', TEXT],
  ['--color-muted', '--color-surface', TEXT],
  ['--color-link', '--color-bg', TEXT],
  ['--color-link', '--color-surface', TEXT],
  ['--color-link', '--color-tint', TEXT],
  ['--color-on-accent', '--color-accent', TEXT],
  ['--color-signature', '--color-bg', UI],
  ['--color-focus', '--color-bg', UI],
  ['--color-focus', '--color-surface', UI],
];

describe('tokens.css', () => {
  it('defines every colour token in the contrast checks', () => {
    for (const [fg, bg] of pairs) {
      expect(tokens.light.has(fg), fg).toBe(true);
      expect(tokens.light.has(bg), bg).toBe(true);
    }
  });

  for (const mode of ['light', 'dark'] as const) {
    describe(`${mode} mode`, () => {
      it.each(pairs)('%s on %s meets %d:1', (fg, bg, min) => {
        const ratio = contrastRatio(tokens[mode].get(fg)!, tokens[mode].get(bg)!);
        expect(ratio, `${fg} on ${bg} is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(min);
      });
    });
  }
});
