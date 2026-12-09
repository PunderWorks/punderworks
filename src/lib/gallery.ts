/**
 * Navigation logic for the board image gallery (carousel and full-size
 * viewer). Plain functions, no DOM, so they can be tested; the wiring lives in
 * src/components/Gallery.astro.
 */

/** Wraps an index into 0..count-1, so stepping past either end wraps around. */
export function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
}

export type GalleryAction = 'prev' | 'next' | 'first' | 'last';

/** The gallery action for a key, or null if the gallery doesn't handle it. */
export function keyAction(key: string): GalleryAction | null {
  switch (key) {
    case 'ArrowLeft':
      return 'prev';
    case 'ArrowRight':
      return 'next';
    case 'Home':
      return 'first';
    case 'End':
      return 'last';
    default:
      return null;
  }
}

/** The index an action moves to from `current`, wrapping at the ends. */
export function applyAction(action: GalleryAction, current: number, count: number): number {
  switch (action) {
    case 'prev':
      return wrapIndex(current - 1, count);
    case 'next':
      return wrapIndex(current + 1, count);
    case 'first':
      return 0;
    case 'last':
      return Math.max(count - 1, 0);
  }
}

/** The slide a scroll position shows: the nearest one, clamped to the list. */
export function slideAt(scrollLeft: number, slideWidth: number, count: number): number {
  if (slideWidth <= 0 || count <= 0) return 0;
  return Math.min(Math.max(Math.round(scrollLeft / slideWidth), 0), count - 1);
}

/** Position text for screen readers and slide labels: "2 of 7". */
export function positionLabel(index: number, count: number): string {
  return `${index + 1} of ${count}`;
}

/**
 * The action a finished swipe asks for, or null. It must travel at least
 * `threshold` px and be more sideways than vertical, so a scroll or a tap
 * isn't read as a swipe. Swiping left (negative dx) shows the next image.
 */
export function swipeAction(dx: number, dy: number, threshold = 40): 'prev' | 'next' | null {
  if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy)) return null;
  return dx < 0 ? 'next' : 'prev';
}
