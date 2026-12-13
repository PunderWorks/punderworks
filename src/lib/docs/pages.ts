import type { DocsLayout } from './sources';

/** The shared docs layout every board repo follows (see AGENTS.md). */

export const REQUIRED_DOC_PAGES = ['index.md', 'pinout.md', 'wiring.md', 'troubleshooting.md'] as const;
/** Passive boards have no firmware, so this page is optional. */
export const OPTIONAL_DOC_PAGES = ['firmware.md'] as const;

/** Throws, naming the board and every missing file, if a required page is absent. */
export function checkDocPages(
  board: string,
  repo: string,
  ref: string,
  files: readonly string[],
  layout: DocsLayout = 'standard',
): void {
  const present = new Set(files);
  const required = layout === 'custom' ? (['index.md'] as const) : REQUIRED_DOC_PAGES;
  const missing = required.filter((p) => !present.has(p));
  if (missing.length > 0) {
    throw new Error(
      `Docs for board "${board}" (${repo}@${ref}) are missing required pages: ${missing
        .map((m) => `docs/${m}`)
        .join(', ')}`,
    );
  }
}

/** "index.md" -> "", "pinout.md" -> "pinout". */
export function pageSlug(file: string): string {
  const base = file.replace(/\.md$/i, '');
  return base === 'index' ? '' : base;
}

/** Site URL for a board's doc page. */
export function docUrl(board: string, slug: string): string {
  return slug ? `/docs/${board}/${slug}/` : `/docs/${board}/`;
}

/** How a docs ref is shown: a full commit hash shortened to 7 characters, a tag as is. */
export function displayRef(ref: string): string {
  return /^[0-9a-f]{40}$/i.test(ref) ? ref.slice(0, 7) : ref;
}
