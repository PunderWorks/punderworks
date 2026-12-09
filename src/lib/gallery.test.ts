import { describe, expect, it } from 'vitest';
import { applyAction, keyAction, positionLabel, slideAt, swipeAction, wrapIndex } from './gallery';

describe('wrapIndex', () => {
  it('keeps an index in range', () => {
    expect(wrapIndex(2, 5)).toBe(2);
  });

  it('wraps past the last image to the first', () => {
    expect(wrapIndex(5, 5)).toBe(0);
  });

  it('wraps before the first image to the last', () => {
    expect(wrapIndex(-1, 5)).toBe(4);
  });

  it('returns 0 for an empty gallery', () => {
    expect(wrapIndex(3, 0)).toBe(0);
  });
});

describe('keyAction', () => {
  it.each([
    ['ArrowLeft', 'prev'],
    ['ArrowRight', 'next'],
    ['Home', 'first'],
    ['End', 'last'],
  ])('maps %s to %s', (key, action) => {
    expect(keyAction(key)).toBe(action);
  });

  it('ignores other keys', () => {
    expect(keyAction('Enter')).toBeNull();
    expect(keyAction('ArrowUp')).toBeNull();
  });
});

describe('applyAction', () => {
  it('steps forward and back', () => {
    expect(applyAction('next', 1, 4)).toBe(2);
    expect(applyAction('prev', 1, 4)).toBe(0);
  });

  it('wraps at both ends', () => {
    expect(applyAction('next', 3, 4)).toBe(0);
    expect(applyAction('prev', 0, 4)).toBe(3);
  });

  it('jumps to the first and last image', () => {
    expect(applyAction('first', 2, 4)).toBe(0);
    expect(applyAction('last', 0, 4)).toBe(3);
  });

  it('stays at 0 with one image', () => {
    expect(applyAction('next', 0, 1)).toBe(0);
    expect(applyAction('last', 0, 0)).toBe(0);
  });
});

describe('slideAt', () => {
  it('picks the slide nearest the scroll position', () => {
    expect(slideAt(0, 600, 5)).toBe(0);
    expect(slideAt(1180, 600, 5)).toBe(2);
    expect(slideAt(1290, 600, 5)).toBe(2);
  });

  it('clamps to the list', () => {
    expect(slideAt(9000, 600, 5)).toBe(4);
    expect(slideAt(-50, 600, 5)).toBe(0);
  });

  it('returns 0 before layout (zero width)', () => {
    expect(slideAt(100, 0, 5)).toBe(0);
  });
});

describe('positionLabel', () => {
  it('counts from 1', () => {
    expect(positionLabel(1, 7)).toBe('2 of 7');
  });
});

describe('swipeAction', () => {
  it('reads a left swipe as next and a right swipe as previous', () => {
    expect(swipeAction(-80, 5)).toBe('next');
    expect(swipeAction(80, -5)).toBe('prev');
  });

  it('ignores short moves and taps', () => {
    expect(swipeAction(-20, 0)).toBeNull();
    expect(swipeAction(0, 0)).toBeNull();
  });

  it('ignores mostly vertical moves', () => {
    expect(swipeAction(-60, 90)).toBeNull();
  });
});
