/**
 * Which board repos to pull docs from. Reads `repo` and `docsRef` straight
 * from each board file's frontmatter, because a loader can't depend on
 * another collection having loaded first.
 */

export type DocsLayout = 'standard' | 'custom';

export interface DocsSource {
  board: string;
  repo: string;
  ref: string;
  layout?: DocsLayout;
}

function frontmatter(text: string): string {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  return m?.[1] ?? '';
}

/** A top-level `key: value` scalar, without quotes or a trailing comment. */
export function readScalar(text: string, key: string): string | undefined {
  const re = new RegExp(`^${key}:[ \\t]*(.*)$`, 'm');
  const raw = re.exec(frontmatter(text))?.[1];
  if (raw === undefined) return undefined;
  let value = raw.trim();
  const quoted = /^(["'])(.*)\1/.exec(value);
  if (quoted) return quoted[2] || undefined;
  value = value.replace(/\s+#.*$/, '').trim();
  return value || undefined;
}

/**
 * The docs source for one board file. Docs are pulled only when a board has
 * both `repo` and `docsRef`: a repo alone just enables GitHub links, so a
 * board can be listed before its repo follows the shared docs layout.
 */
export function readDocsSource(board: string, text: string): DocsSource | null {
  const repo = readScalar(text, 'repo');
  const ref = readScalar(text, 'docsRef');
  if (!ref) return null;
  if (!repo) throw new Error(`Board "${board}" has docsRef "${ref}" but no repo.`);
  const rawLayout = readScalar(text, 'docsLayout');
  if (rawLayout !== undefined && rawLayout !== 'standard' && rawLayout !== 'custom') {
    throw new Error(`Board "${board}" has invalid docsLayout "${rawLayout}" (expected "standard" or "custom").`);
  }
  return rawLayout === 'custom' ? { board, repo, ref, layout: 'custom' } : { board, repo, ref };
}
