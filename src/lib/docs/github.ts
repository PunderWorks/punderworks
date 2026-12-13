import { checkDocPages, OPTIONAL_DOC_PAGES, REQUIRED_DOC_PAGES } from './pages';
import type { DocsSource } from './sources';

export interface DocFile {
  name: string;
  text: string;
}

export type Fetch = (url: string, init?: { headers?: Record<string, string> }) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  text(): Promise<string>;
}>;

const KNOWN = new Set<string>([...REQUIRED_DOC_PAGES, ...OPTIONAL_DOC_PAGES]);

/**
 * Fetch a board repo's docs/*.md at its pinned ref. Lists the folder with
 * the GitHub API (authenticated if a token is given), then downloads each
 * known page raw. Throws with the board, repo, and ref in the message.
 */
export async function fetchBoardDocs(
  source: DocsSource,
  options: { token?: string | undefined; fetch?: Fetch } = {},
): Promise<DocFile[]> {
  const doFetch = options.fetch ?? (globalThis.fetch as unknown as Fetch);
  const { board, repo, ref } = source;
  const where = `board "${board}" (${repo}@${ref})`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const listUrl = `https://api.github.com/repos/${repo}/contents/docs?ref=${encodeURIComponent(ref)}`;
  const list = await doFetch(listUrl, { headers });
  if (list.status === 404) throw new Error(`No docs/ folder found for ${where}`);
  if (!list.ok) throw new Error(`GitHub returned ${list.status} listing docs for ${where}`);

  const layout = source.layout ?? 'standard';
  const entries = (await list.json()) as Array<{ name: string; type: string }>;
  const names = entries.filter((e) => e.type === 'file').map((e) => e.name);
  checkDocPages(board, repo, ref, names, layout);

  const pages = layout === 'custom' ? names.filter((n) => n.endsWith('.md')) : names.filter((n) => KNOWN.has(n));
  return Promise.all(
    pages.map(async (name) => {
      const url = `https://raw.githubusercontent.com/${repo}/${encodeURIComponent(ref)}/docs/${name}`;
      const res = await doFetch(url);
      if (!res.ok) throw new Error(`GitHub returned ${res.status} for docs/${name} of ${where}`);
      return { name, text: await res.text() };
    }),
  );
}
