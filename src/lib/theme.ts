/**
 * Light/dark theme choice. With no stored choice the site follows the
 * system setting through CSS (`color-scheme: light dark`); a stored choice
 * sets `data-theme` on <html> to override it.
 *
 * The inline script in BaseLayout repeats `parseStoredTheme` in plain JS so
 * it can run before first paint; keep the two in step.
 */

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

export function parseStoredTheme(value: string | null | undefined): Theme | null {
  return value === 'light' || value === 'dark' ? value : null;
}

export function resolveTheme(stored: Theme | null, systemPrefersDark: boolean): Theme {
  return stored ?? (systemPrefersDark ? 'dark' : 'light');
}

export function toggleTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark';
}
