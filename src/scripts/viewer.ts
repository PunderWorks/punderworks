/**
 * Browser wiring for Viewer.astro: shows one image of a list full size, with
 * prev/next buttons, arrow keys, and swipe. The stepping logic is in
 * src/lib/gallery.ts, where it's unit-tested; this file only touches the DOM.
 */
import { applyAction, keyAction, positionLabel, swipeAction, wrapIndex, type GalleryAction } from '../lib/gallery';

export interface ViewerImage {
  src: string;
  alt: string;
}

export interface ViewerOptions {
  /** The images to step through, read each time the viewer opens (so they can follow the theme). */
  images: () => ViewerImage[];
  /** Called with the index last shown when the viewer closes. */
  onClose?: (index: number) => void;
}

export function setUpViewer(dialog: HTMLDialogElement, { images, onClose }: ViewerOptions) {
  const $ = <T extends Element>(selector: string) => dialog.querySelector<T>(selector)!;
  const img = $<HTMLImageElement>('[data-viewer-img]');
  const caption = $<HTMLElement>('[data-viewer-caption]');
  const counter = $<HTMLElement>('[data-viewer-count]');
  const figure = $<HTMLElement>('[data-viewer-figure]');
  const prev = $<HTMLButtonElement>('[data-viewer-prev]');
  const next = $<HTMLButtonElement>('[data-viewer-next]');

  let list: ViewerImage[] = [];
  let viewing = 0;
  const many = () => list.length > 1;

  function render(index: number) {
    viewing = wrapIndex(index, list.length);
    const image = list[viewing];
    if (!image) return;
    img.src = image.src;
    img.alt = image.alt;
    caption.textContent = image.alt;
    counter.textContent = many() ? positionLabel(viewing, list.length) : '';
    // Fetch the neighbours so stepping through feels instant.
    if (many()) {
      for (const offset of [-1, 1]) {
        const neighbour = list[wrapIndex(viewing + offset, list.length)];
        if (neighbour) new Image().src = neighbour.src;
      }
    }
  }

  function step(action: GalleryAction) {
    if (many()) render(applyAction(action, viewing, list.length));
  }

  $('[data-close]').addEventListener('click', () => dialog.close());
  // A click on the dialog itself (not its contents) is a click on the empty space around the image.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => onClose?.(viewing));

  prev.addEventListener('click', () => step('prev'));
  next.addEventListener('click', () => step('next'));
  dialog.addEventListener('keydown', (event) => {
    const action = keyAction(event.key);
    if (!action || !many()) return;
    event.preventDefault();
    step(action);
  });

  let start: { x: number; y: number } | null = null;
  figure.addEventListener('pointerdown', (event) => {
    start = { x: event.clientX, y: event.clientY };
  });
  figure.addEventListener('pointerup', (event) => {
    if (!start) return;
    const action = swipeAction(event.clientX - start.x, event.clientY - start.y);
    start = null;
    if (action) step(action);
  });

  return {
    open(index: number) {
      list = images();
      prev.hidden = next.hidden = !many();
      render(index);
      dialog.showModal();
    },
  };
}
