import { describe, expect, it } from 'vitest';
import { fetchBoardDocs } from './github';

const source = { board: 'snips', repo: 'PunderWorks/Snips', ref: 'v1.0.0' };
const required = ['index.md', 'pinout.md', 'wiring.md', 'troubleshooting.md'];

function fakeFetch(listing: string[] | number, failRaw?: string) {
  const calls: Array<{ url: string; headers?: Record<string, string> }> = [];
  const fetch = async (url: string, init?: { headers?: Record<string, string> }) => {
    calls.push({ url, ...(init?.headers ? { headers: init.headers } : {}) });
    if (url.startsWith('https://api.github.com/')) {
      if (typeof listing === 'number') return { ok: false, status: listing, json: async () => ({}), text: async () => '' };
      const body = [...listing.map((name) => ({ name, type: 'file' })), { name: 'images', type: 'dir' }];
      return { ok: true, status: 200, json: async () => body, text: async () => '' };
    }
    const name = url.split('/').at(-1)!;
    if (name === failRaw) return { ok: false, status: 500, json: async () => ({}), text: async () => '' };
    return { ok: true, status: 200, json: async () => ({}), text: async () => `# ${name}` };
  };
  return { fetch, calls };
}

describe('fetchBoardDocs', () => {
  it('lists docs/ at the ref and downloads each known page', async () => {
    const { fetch, calls } = fakeFetch([...required, 'firmware.md', 'notes.txt', 'draft.md']);
    const files = await fetchBoardDocs(source, { fetch });
    expect(files.map((f) => f.name).sort()).toEqual([...required, 'firmware.md'].sort());
    expect(files.find((f) => f.name === 'pinout.md')?.text).toBe('# pinout.md');
    expect(calls[0]?.url).toBe('https://api.github.com/repos/PunderWorks/Snips/contents/docs?ref=v1.0.0');
    expect(calls.some((c) => c.url === 'https://raw.githubusercontent.com/PunderWorks/Snips/v1.0.0/docs/wiring.md')).toBe(true);
  });

  it('sends the token only when one is given', async () => {
    const withToken = fakeFetch(required);
    await fetchBoardDocs(source, { fetch: withToken.fetch, token: 'abc' });
    expect(withToken.calls[0]?.headers?.Authorization).toBe('Bearer abc');

    const without = fakeFetch(required);
    await fetchBoardDocs(source, { fetch: without.fetch });
    expect(without.calls[0]?.headers?.Authorization).toBeUndefined();
  });

  it('fails clearly when docs/ is missing or GitHub errors', async () => {
    await expect(fetchBoardDocs(source, { fetch: fakeFetch(404).fetch })).rejects.toThrow(
      'No docs/ folder found for board "snips" (PunderWorks/Snips@v1.0.0)',
    );
    await expect(fetchBoardDocs(source, { fetch: fakeFetch(403).fetch })).rejects.toThrow(
      'GitHub returned 403 listing docs for board "snips"',
    );
  });

  it('fails when a required page is missing', async () => {
    await expect(fetchBoardDocs(source, { fetch: fakeFetch(['index.md']).fetch })).rejects.toThrow(
      'missing required pages: docs/pinout.md, docs/wiring.md, docs/troubleshooting.md',
    );
  });

  it('fails when a page download fails', async () => {
    await expect(fetchBoardDocs(source, { fetch: fakeFetch(required, 'wiring.md').fetch })).rejects.toThrow(
      'GitHub returned 500 for docs/wiring.md of board "snips"',
    );
  });

  it('downloads all markdown pages when layout is custom', async () => {
    const customPages = ['index.md', 'getting-started.md', 'user-guide.md', 'notes.txt'];
    const { fetch } = fakeFetch(customPages);
    const files = await fetchBoardDocs({ ...source, layout: 'custom' }, { fetch });
    expect(files.map((f) => f.name).sort()).toEqual(['getting-started.md', 'index.md', 'user-guide.md']);
  });
});
