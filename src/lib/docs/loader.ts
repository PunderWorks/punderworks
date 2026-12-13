import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Loader } from 'astro/loaders';
import { fetchBoardDocs, type Fetch } from './github';
import { splitLeadingHeading } from './heading';
import { rewriteDocLinks } from './links';
import { pageSlug } from './pages';
import { readDocsSource, type DocsSource } from './sources';

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/;

/**
 * Rewrite links in the body only, leaving frontmatter as written, and take
 * off a leading `# Heading`, which the page shows itself.
 */
function prepareDoc(text: string, source: DocsSource): { markdown: string; heading?: string } {
  const fm = FRONTMATTER.exec(text)?.[0] ?? '';
  const { heading, body } = splitLeadingHeading(text.slice(fm.length));
  const markdown = fm + rewriteDocLinks(body, source);
  return heading ? { markdown, heading } : { markdown };
}

async function readSources(boardsDir: string): Promise<DocsSource[]> {
  const files = (await readdir(boardsDir)).filter((f) => f.endsWith('.md')).sort();
  const sources = await Promise.all(
    files.map(async (f) => readDocsSource(f.replace(/\.md$/, ''), await readFile(join(boardsDir, f), 'utf8'))),
  );
  return sources.filter((s): s is DocsSource => s !== null);
}

/**
 * Pulls docs/ from each board's GitHub repo at its pinned docsRef. Boards
 * without a docsRef are skipped. Any error (missing page, bad ref, GitHub
 * failure) fails the build with the board named.
 */
export function githubDocsLoader(options: {
  boardsDir: string;
  /** For tests: replaces the network. */
  fetch?: Fetch;
}): Loader {
  return {
    name: 'github-docs',
    async load({ store, parseData, renderMarkdown, logger }) {
      const sources = await readSources(options.boardsDir);
      store.clear();
      if (sources.length === 0) {
        logger.info('No boards have a docsRef yet; skipping docs.');
        return;
      }
      const token = process.env.GITHUB_TOKEN;
      if (!token) logger.warn('GITHUB_TOKEN is not set; GitHub API rate limits are much lower.');

      for (const source of sources) {
        const files = await fetchBoardDocs(source, { token, ...(options.fetch ? { fetch: options.fetch } : {}) });
        for (const file of files) {
          const page = pageSlug(file.name);
          const id = `${source.board}/${page || 'index'}`;
          const { markdown, heading } = prepareDoc(file.text, source);
          const rendered = await renderMarkdown(markdown);
          const fm = rendered.metadata?.frontmatter ?? {};
          const data = await parseData({
            id,
            data: { ...fm, ...(heading ? { heading } : {}), board: source.board, page, repo: source.repo, ref: source.ref },
          });
          store.set({ id, data, rendered });
        }
        logger.info(`Loaded ${files.length} doc pages for ${source.board} (${source.repo}@${source.ref})`);
      }
    },
  };
}
