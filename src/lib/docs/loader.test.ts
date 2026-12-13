import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Fetch } from './github';
import { githubDocsLoader } from './loader';

const PAGES: Record<string, string> = {
  'index.md': '---\ntitle: Overview\nlink: pinout.md\n---\nSee [pinout](pinout.md).\n',
  'pinout.md': '---\ntitle: Pinout\norder: 1\n---\n![Top](images/top.jpg)\n',
  'wiring.md': '---\ntitle: Wiring\n---\n# Wiring the board\n\nWiring.\n',
  'troubleshooting.md': '---\ntitle: Troubleshooting\n---\nHelp.\n',
};

const fakeFetch: Fetch = async (url) => {
  if (url.startsWith('https://api.github.com/')) {
    const body = Object.keys(PAGES).map((name) => ({ name, type: 'file' }));
    return { ok: true, status: 200, json: async () => body, text: async () => '' };
  }
  const name = url.split('/').at(-1)!;
  return { ok: true, status: 200, json: async () => ({}), text: async () => PAGES[name]! };
};

function fakeContext() {
  const entries = new Map<string, { id: string; data: Record<string, unknown>; rendered: { html: string } }>();
  const logger = { info: vi.fn(), warn: vi.fn() };
  const context = {
    store: {
      clear: () => entries.clear(),
      set: (e: { id: string; data: Record<string, unknown>; rendered: { html: string } }) => {
        entries.set(e.id, e);
        return true;
      },
    },
    parseData: async ({ data }: { id: string; data: Record<string, unknown> }) => data,
    // Stand-in for Astro's renderer: split off frontmatter, keep the body as "html".
    renderMarkdown: async (text: string) => {
      const m = /^---\n([\s\S]*?)\n---\n?/.exec(text);
      const frontmatter = Object.fromEntries(
        (m?.[1] ?? '').split('\n').map((line) => {
          const [k, ...v] = line.split(': ');
          const value = v.join(': ');
          return [k, /^\d+$/.test(value) ? Number(value) : value];
        }),
      );
      return { html: text.slice(m?.[0].length ?? 0), metadata: { frontmatter } };
    },
    logger,
  };
  return { entries, logger, context };
}

describe('githubDocsLoader', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'boards-'));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  const board = (name: string, fm: string) => writeFile(join(dir, `${name}.md`), `---\n${fm}\n---\nBody\n`);
  const run = (ctx: ReturnType<typeof fakeContext>['context']) =>
    githubDocsLoader({ boardsDir: dir, fetch: fakeFetch }).load(ctx as never);

  it('loads every page for boards with a docsRef, rewriting links in the body only', async () => {
    await board('snips', 'name: Snips\nrepo: PunderWorks/Snips\ndocsRef: v1.0.0');
    await board('power', 'name: Power\nrepo: PunderWorks/PowerBoards');
    const { entries, context } = fakeContext();
    await run(context);

    expect([...entries.keys()].sort()).toEqual([
      'snips/index',
      'snips/pinout',
      'snips/troubleshooting',
      'snips/wiring',
    ]);
    const index = entries.get('snips/index')!;
    expect(index.data).toMatchObject({ title: 'Overview', board: 'snips', page: '', repo: 'PunderWorks/Snips', ref: 'v1.0.0' });
    // Frontmatter is left alone; the body link is rewritten.
    expect(index.data.link).toBe('pinout.md');
    expect(index.rendered.html).toContain('[pinout](/docs/snips/pinout/)');
    // A leading # Heading becomes the page heading, not a second one in the body.
    const wiring = entries.get('snips/wiring')!;
    expect(wiring.data).toMatchObject({ title: 'Wiring', heading: 'Wiring the board' });
    expect(wiring.rendered.html).toBe('Wiring.\n');
    expect(index.data.heading).toBeUndefined();
    expect(entries.get('snips/pinout')!.rendered.html).toContain(
      'https://raw.githubusercontent.com/PunderWorks/Snips/v1.0.0/docs/images/top.jpg',
    );
  });

  it('skips everything, without warning about the token, when no board has a docsRef', async () => {
    await board('power', 'name: Power\nrepo: PunderWorks/PowerBoards');
    const { entries, logger, context } = fakeContext();
    await run(context);
    expect(entries.size).toBe(0);
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it('supports custom docsLayout boards with arbitrary markdown pages', async () => {
    await board('snips', 'name: Snips\nrepo: PunderWorks/Snips\ndocsRef: v1.0.0\ndocsLayout: custom');
    const customPages: Record<string, string> = {
      'index.md': '---\ntitle: Overview\n---\nSee [User Guide](user-guide.md).\n',
      'user-guide.md': '---\ntitle: User Guide\norder: 20\n---\nHello.\n',
    };
    const customFetch: Fetch = async (url) => {
      if (url.startsWith('https://api.github.com/')) {
        return {
          ok: true,
          status: 200,
          json: async () => Object.keys(customPages).map((name) => ({ name, type: 'file' })),
          text: async () => '',
        };
      }
      const name = url.split('/').at(-1)!;
      return { ok: true, status: 200, json: async () => ({}), text: async () => customPages[name]! };
    };
    const { entries, context } = fakeContext();
    await githubDocsLoader({ boardsDir: dir, fetch: customFetch }).load(context as never);
    expect([...entries.keys()].sort()).toEqual(['snips/index', 'snips/user-guide']);
    expect(entries.get('snips/index')!.rendered.html).toContain('[User Guide](/docs/snips/user-guide/)');
  });

  it('warns when GITHUB_TOKEN is missing and there are docs to fetch', async () => {
    await board('snips', 'repo: PunderWorks/Snips\ndocsRef: v1.0.0');
    const saved = process.env.GITHUB_TOKEN;
    delete process.env.GITHUB_TOKEN;
    try {
      const { logger, context } = fakeContext();
      await run(context);
      expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('GITHUB_TOKEN is not set'));
    } finally {
      if (saved !== undefined) process.env.GITHUB_TOKEN = saved;
    }
  });

  it('stays quiet about the token when GITHUB_TOKEN is set', async () => {
    await board('snips', 'repo: PunderWorks/Snips\ndocsRef: v1.0.0');
    vi.stubEnv('GITHUB_TOKEN', 'test-token');
    try {
      const { logger, context } = fakeContext();
      await run(context);
      expect(logger.warn).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('uses the global fetch when none is passed in', async () => {
    await board('snips', 'repo: PunderWorks/Snips\ndocsRef: v1.0.0');
    vi.stubGlobal('fetch', fakeFetch);
    try {
      const { entries, context } = fakeContext();
      await githubDocsLoader({ boardsDir: dir }).load(context as never);
      expect(entries.size).toBe(4);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('handles a page with no frontmatter and a render with no metadata', async () => {
    await board('snips', 'repo: PunderWorks/Snips\ndocsRef: v1.0.0');
    const plain: Fetch = async (url) => {
      const res = await fakeFetch(url);
      return url.endsWith('/wiring.md') ? { ...res, text: async () => 'See [pinout](pinout.md).\n' } : res;
    };
    const { entries, context } = fakeContext();
    const render = context.renderMarkdown;
    context.renderMarkdown = async (text: string) =>
      text.startsWith('---') ? render(text) : ({ html: text } as Awaited<ReturnType<typeof render>>);
    await githubDocsLoader({ boardsDir: dir, fetch: plain }).load(context as never);

    const wiring = entries.get('snips/wiring')!;
    expect(wiring.rendered.html).toBe('See [pinout](/docs/snips/pinout/).\n');
    expect(wiring.data).toEqual({ board: 'snips', page: 'wiring', repo: 'PunderWorks/Snips', ref: 'v1.0.0' });
  });
});
