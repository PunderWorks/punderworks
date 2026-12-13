import { describe, expect, it } from 'vitest';
import { checkDocPages, displayRef, docUrl, pageSlug } from './pages';

describe('checkDocPages', () => {
  it('passes when every required page is there, with or without firmware.md', () => {
    const required = ['index.md', 'pinout.md', 'wiring.md', 'troubleshooting.md'];
    expect(() => checkDocPages('snips', 'o/r', 'v1', required)).not.toThrow();
    expect(() => checkDocPages('snips', 'o/r', 'v1', [...required, 'firmware.md'])).not.toThrow();
  });

  it('names the board, repo, ref, and every missing file', () => {
    expect(() => checkDocPages('snips', 'PunderWorks/Snips', 'v1.0.0', ['index.md', 'wiring.md'])).toThrow(
      'Docs for board "snips" (PunderWorks/Snips@v1.0.0) are missing required pages: docs/pinout.md, docs/troubleshooting.md',
    );
  });

  it('only requires index.md when layout is custom', () => {
    expect(() => checkDocPages('snips', 'o/r', 'v1', ['index.md', 'user-guide.md'], 'custom')).not.toThrow();
    expect(() => checkDocPages('snips', 'PunderWorks/Snips', 'v1.0.0', ['user-guide.md'], 'custom')).toThrow(
      'Docs for board "snips" (PunderWorks/Snips@v1.0.0) are missing required pages: docs/index.md',
    );
  });
});

describe('pageSlug and docUrl', () => {
  it('maps index.md to the board docs root', () => {
    expect(pageSlug('index.md')).toBe('');
    expect(docUrl('snips', '')).toBe('/docs/snips/');
  });

  it('maps other pages to their own path', () => {
    expect(pageSlug('pinout.md')).toBe('pinout');
    expect(docUrl('snips', 'pinout')).toBe('/docs/snips/pinout/');
  });
});

describe('displayRef', () => {
  it('shortens a full commit hash and leaves tags and short hashes alone', () => {
    expect(displayRef('3741fecf5c071e62214e0e9ca4b2bdd49a9961bb')).toBe('3741fec');
    expect(displayRef('v1.2.0')).toBe('v1.2.0');
    expect(displayRef('3741fec')).toBe('3741fec');
  });
});
