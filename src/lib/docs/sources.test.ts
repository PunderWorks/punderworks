import { describe, expect, it } from 'vitest';
import { readDocsSource, readScalar } from './sources';

const file = (fm: string) => `---\n${fm}\n---\n\nBody with repo: not-this/one\n`;

describe('readScalar', () => {
  it('reads plain, quoted, and commented values from frontmatter only', () => {
    const text = file('repo: PunderWorks/Snips   # the repo\ndocsRef: "v1.2.0"\nname: \'Snips\'');
    expect(readScalar(text, 'repo')).toBe('PunderWorks/Snips');
    expect(readScalar(text, 'docsRef')).toBe('v1.2.0');
    expect(readScalar(text, 'name')).toBe('Snips');
  });

  it('ignores nested keys, missing keys, and empty values', () => {
    const text = file('links:\n  repo: nested/value\ndocsRef:');
    expect(readScalar(text, 'repo')).toBeUndefined();
    expect(readScalar(text, 'docsRef')).toBeUndefined();
    expect(readScalar('no frontmatter', 'repo')).toBeUndefined();
  });
});

describe('readDocsSource', () => {
  it('returns null for a board with no repo', () => {
    expect(readDocsSource('snips', file('name: Snips'))).toBeNull();
  });

  it('returns the repo, ref, and optional custom docsLayout', () => {
    expect(readDocsSource('snips', file('repo: PunderWorks/Snips\ndocsRef: v1.0.0'))).toEqual({
      board: 'snips',
      repo: 'PunderWorks/Snips',
      ref: 'v1.0.0',
    });
    expect(readDocsSource('snips', file('repo: PunderWorks/Snips\ndocsRef: v1.0.0\ndocsLayout: custom'))).toEqual({
      board: 'snips',
      repo: 'PunderWorks/Snips',
      ref: 'v1.0.0',
      layout: 'custom',
    });
    expect(readDocsSource('snips', file('repo: PunderWorks/Snips\ndocsRef: v1.0.0\ndocsLayout: standard'))).toEqual({
      board: 'snips',
      repo: 'PunderWorks/Snips',
      ref: 'v1.0.0',
    });
  });

  it('rejects an invalid docsLayout', () => {
    expect(() => readDocsSource('snips', file('repo: PunderWorks/Snips\ndocsRef: v1.0.0\ndocsLayout: wiki'))).toThrow(
      'Board "snips" has invalid docsLayout "wiki" (expected "standard" or "custom").',
    );
  });

  it('pulls no docs for a repo without a docsRef', () => {
    expect(readDocsSource('snips', file('repo: PunderWorks/Snips'))).toBeNull();
  });

  it('rejects a docsRef without a repo', () => {
    expect(() => readDocsSource('snips', file('docsRef: v1.0.0'))).toThrow(
      'Board "snips" has docsRef "v1.0.0" but no repo.',
    );
  });
});
