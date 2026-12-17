/**
 * Copy and interactive UI helpers for the Amidala marketing page (/amidala/).
 * Plain functions with no DOM access so they can be unit-tested cleanly.
 */

export const AMIDALA_DESCRIPTION =
  'Open-source ESP32-S3 droid control firmware and hardware, at cost. Phone-first web UI, timeline sequences, CAN telemetry, and zero accounts.';

export const AMIDALA_SHARE_ALT =
  'Jessica’s PunderWorks Amidala share card: the Amidala V2 controller PCB and phone-first Droid Control web interface next to “Why not let your droid be run by the Queen?”';

/**
 * Target tab index for keyboard navigation within an accessible tablist,
 * or null if the key isn't handled or there are no tabs.
 */
export function nextTabIndex(current: number, count: number, key: string): number | null {
  if (count <= 0) return null;
  switch (key) {
    case 'ArrowRight':
      return (current + 1) % count;
    case 'ArrowLeft':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/** True when the accordion has items and every item is expanded. */
export function allOpen(states: readonly boolean[]): boolean {
  return states.length > 0 && states.every(Boolean);
}

/** Picks the screenshot URL matching the active theme, with fallback. */
export function pickThemedSrc(
  activeTheme: string | undefined,
  darkSrc: string | null,
  lightSrc: string | null,
): string | null {
  if (activeTheme === 'light') return lightSrc ?? darkSrc;
  return darkSrc ?? lightSrc;
}
