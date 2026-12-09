import { describe, expect, it } from 'vitest';
import { candidateFiles, checkLinks, extractIds, extractLinks } from './link-check';

describe('extractLinks and extractIds', () => {
  it('finds href and src values and decodes entities', () => {
    const html = '<a href="/faq/#a">x</a><img alt="" src="/_astro/x.svg"><link rel="x" href="/a?b=1&amp;c=2">';
    expect(extractLinks(html)).toEqual(['/faq/#a', '/_astro/x.svg', '/a?b=1&c=2']);
  });

  it('collects ids', () => {
    expect(extractIds('<main id="main"><section id="how-ordering-works">')).toEqual(
      new Set(['main', 'how-ordering-works']),
    );
  });
});

describe('candidateFiles', () => {
  it('maps directories, files, and extensionless paths', () => {
    expect(candidateFiles('/')).toEqual(['index.html']);
    expect(candidateFiles('/boards/')).toEqual(['boards/index.html']);
    expect(candidateFiles('/robots.txt')).toEqual(['robots.txt']);
    expect(candidateFiles('/boards')).toEqual(['boards/index.html', 'boards.html']);
    expect(candidateFiles('/a%20b/')).toEqual(['a b/index.html']);
  });
});

describe('checkLinks', () => {
  const pages = new Map([
    ['index.html', '<main id="main"><a href="/faq/#how">How</a> <a href="/boards/">Boards</a> <a href="#main">Top</a>'],
    ['faq/index.html', '<section id="how"></section><a href="../">Home</a><img src="/_astro/logo.svg">'],
    ['404.html', '<a href="https://github.com/PunderWorks">GH</a><a href="mailto:x@y.z">Mail</a><a href="//cdn.x/y">cdn</a>'],
  ]);
  const files = new Set([...pages.keys(), '_astro/logo.svg']);

  it('reports links to files that are not in the build', () => {
    expect(checkLinks(pages, files)).toEqual([
      { page: 'index.html', link: '/boards/', reason: 'no such file in the build' },
    ]);
  });

  it('passes when every target exists, and skips external links', () => {
    expect(checkLinks(pages, new Set([...files, 'boards/index.html']))).toEqual([]);
  });

  it('reports missing anchors on the target page and on the same page', () => {
    const p = new Map([
      ['index.html', '<a href="/faq/#nope">x</a><a href="#gone">y</a>'],
      ['faq/index.html', '<section id="how"></section>'],
    ]);
    expect(checkLinks(p, new Set(p.keys()))).toEqual([
      { page: 'index.html', link: '/faq/#nope', reason: 'no element with id "nope" on faq/index.html' },
      { page: 'index.html', link: '#gone', reason: 'no element with id "gone" on index.html' },
    ]);
  });

  it('resolves relative links from the page URL', () => {
    const p = new Map([['docs/a/x/index.html', '<a href="../y/">y</a><a href="z/">z</a>']]);
    const f = new Set([...p.keys(), 'docs/a/y/index.html']);
    expect(checkLinks(p, f)).toEqual([
      { page: 'docs/a/x/index.html', link: 'z/', reason: 'no such file in the build' },
    ]);
  });
});
