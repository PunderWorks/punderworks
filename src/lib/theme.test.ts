import { describe, expect, it } from 'vitest';
import { parseStoredTheme, resolveTheme, toggleTheme } from './theme';

describe('parseStoredTheme', () => {
  it('accepts light and dark', () => {
    expect(parseStoredTheme('light')).toBe('light');
    expect(parseStoredTheme('dark')).toBe('dark');
  });

  it('ignores missing or unexpected values', () => {
    expect(parseStoredTheme(null)).toBeNull();
    expect(parseStoredTheme(undefined)).toBeNull();
    expect(parseStoredTheme('')).toBeNull();
    expect(parseStoredTheme('Dark')).toBeNull();
    expect(parseStoredTheme('system')).toBeNull();
  });
});

describe('resolveTheme', () => {
  it('follows the system setting when nothing is stored', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
  });

  it('lets a stored choice override the system setting', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

describe('toggleTheme', () => {
  it('flips between light and dark', () => {
    expect(toggleTheme('light')).toBe('dark');
    expect(toggleTheme('dark')).toBe('light');
  });
});
