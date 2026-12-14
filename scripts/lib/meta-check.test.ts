import { describe, expect, it } from 'vitest';
import { checkMeta, extractMeta } from './meta-check';

const SITE = 'https://punderworks.com';
const good = `<html><head><title>Snips · Jessica's PunderWorks</title>
<meta name="description" content="Tiny controllers.">
<meta property="og:title" content="Snips">
<meta property="og:description" content="Tiny controllers.">
<meta property="og:url" content="${SITE}/boards/snips/">
<meta property="og:image" content="${SITE}/share/snips.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Two controllers">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image:alt" content="Two controllers">
</head></html>`;
const files = new Set(['share/snips.jpg']);
const check = (html: string, f = files) => checkMeta(new Map([['boards/snips/index.html', html]]), f, SITE);

describe('extractMeta', () => {
  it('reads name and property tags, keeping the first of each', () => {
    const meta = extractMeta('<meta name="a" content="1"><meta property="og:b" content="2"><meta name="a" content="3">');
    expect([...meta]).toEqual([
      ['a', '1'],
      ['og:b', '2'],
    ]);
  });
});

describe('checkMeta', () => {
  it('passes a complete page', () => {
    expect(check(good)).toEqual([]);
  });

  it('reports a missing title and tags', () => {
    const reasons = check(good.replace(/<title>[^<]*<\/title>/, '<title> </title>').replace(/<meta name="description"[^>]*>/, '')).map(
      (p) => p.reason,
    );
    expect(reasons).toEqual(['no <title>', 'no description']);
  });

  it('reports a small card or the wrong image size', () => {
    const reasons = check(good.replace('summary_large_image', 'summary').replace('content="630"', 'content="625"')).map(
      (p) => p.reason,
    );
    expect(reasons).toEqual(['twitter:card is not summary_large_image', 'og:image is not marked 1200 × 630']);
  });

  it('reports an image that is off the site or not in the build', () => {
    expect(check(good.replace(`${SITE}/share`, 'https://example.com/share'))[0]?.reason).toMatch(/not on/);
    expect(check(good, new Set())[0]?.reason).toBe(`og:image is missing from the build: ${SITE}/share/snips.jpg`);
  });
});
