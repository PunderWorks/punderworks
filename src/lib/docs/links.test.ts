import { describe, expect, it } from 'vitest';
import { rewriteDocLinks, rewriteTarget } from './links';

const ctx = { board: 'snips', repo: 'PunderWorks/Snips', ref: 'v1.0.0' };
const raw = 'https://raw.githubusercontent.com/PunderWorks/Snips/v1.0.0';
const gh = 'https://github.com/PunderWorks/Snips';

describe('rewriteTarget', () => {
  it('turns links to other doc pages into site URLs, keeping anchors', () => {
    expect(rewriteTarget('pinout.md', ctx, false)).toBe('/docs/snips/pinout/');
    expect(rewriteTarget('./wiring.md#power', ctx, false)).toBe('/docs/snips/wiring/#power');
    expect(rewriteTarget('index.md', ctx, false)).toBe('/docs/snips/');
  });

  it('points images at the raw file, pinned to the ref', () => {
    expect(rewriteTarget('images/top.jpg', ctx, true)).toBe(`${raw}/docs/images/top.jpg`);
    expect(rewriteTarget('./images/a b.png', ctx, true)).toBe(`${raw}/docs/images/a b.png`);
    expect(rewriteTarget('../hardware/render.png', ctx, true)).toBe(`${raw}/hardware/render.png`);
  });

  it('points other repo files and folders at GitHub, pinned to the ref', () => {
    expect(rewriteTarget('../hardware/bom.csv', ctx, false)).toBe(`${gh}/blob/v1.0.0/hardware/bom.csv`);
    expect(rewriteTarget('../firmware/', ctx, false)).toBe(`${gh}/tree/v1.0.0/firmware`);
    expect(rewriteTarget('../README.md#build', ctx, false)).toBe(`${gh}/blob/v1.0.0/README.md#build`);
  });

  it('leaves absolute URLs, site paths, anchors, and mailto alone', () => {
    for (const t of ['https://example.com/x', '//cdn.example.com/x', '/boards/', '#power', 'mailto:a@b.c']) {
      expect(rewriteTarget(t, ctx, false)).toBe(t);
    }
  });
});

describe('rewriteDocLinks', () => {
  it('rewrites Markdown links and images, keeping link text and titles', () => {
    const md = 'See [the pinout](pinout.md "Pinout") and ![Top view](images/top.jpg).';
    expect(rewriteDocLinks(md, ctx)).toBe(
      `See [the pinout](/docs/snips/pinout/ "Pinout") and ![Top view](${raw}/docs/images/top.jpg).`,
    );
  });

  it('rewrites HTML img src and a href', () => {
    const html = '<img alt="Top" src="images/top.jpg" width="300"> <a class="x" href="../firmware/">fw</a>';
    expect(rewriteDocLinks(html, ctx)).toBe(
      `<img alt="Top" src="${raw}/docs/images/top.jpg" width="300"> <a class="x" href="${gh}/tree/v1.0.0/firmware">fw</a>`,
    );
  });

  it('leaves text without links unchanged', () => {
    expect(rewriteDocLinks('Plain [text] (not a link).', ctx)).toBe('Plain [text] (not a link).');
  });
});
