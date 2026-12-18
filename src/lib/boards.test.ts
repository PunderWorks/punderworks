import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import {
  featureBoards,
  addOnAnchor,
  boardLinks,
  boardSchema,
  buildLinks,
  compareBoards,
  imageTag,
  isOrderable,
  docsBoardFor,
  externalDocsUrl,
  formatAsOf,
  formatCost,
  formatList,
  githubUrl,
  landingBoards,
  lowestCost,
  printableLinks,
  providerList,
  resolveRelated,
  statusLabel,
  type Order,
} from './boards';

const schema = boardSchema(() => z.string());

const base = { name: 'Droid CAN Bridge', tagline: 'Bridges CAN bus.', status: 'coming-soon' };
const order = {
  kind: 'assembled',
  provider: 'pcbway',
  url: 'https://www.pcbway.com/project/shareproject/example.html',
  estimatedCost: { amount: 45, asOf: '2026-12-01' },
};

describe('boardSchema', () => {
  it('accepts a minimal coming-soon board and fills defaults', () => {
    const board = schema.parse(base);
    expect(board).toMatchObject({
      featured: false,
      sortOrder: 100,
      orders: [],
      addOns: [],
      links: {},
      extras: [],
      images: [],
      specs: [],
      related: [],
    });
  });

  it('requires an order option when a board is available', () => {
    const result = schema.safeParse({ ...base, status: 'available' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['orders']);
  });

  it('accepts an available board with an order, defaulting currency and parsing the date', () => {
    const board = schema.parse({ ...base, status: 'available', orders: [order] });
    expect(board.orders[0]?.estimatedCost).toEqual({
      amount: 45,
      currency: 'USD',
      asOf: new Date('2026-12-01'),
    });
  });

  it('accepts add-ons with their own order options', () => {
    const board = schema.parse({
      ...base,
      addOns: [{ name: 'XBee Carrier', description: 'Holds the XBee radio.', note: 'Needed for wireless.', orders: [order] }],
    });
    expect(board.addOns[0]?.orders[0]?.provider).toBe('pcbway');
    expect(schema.parse({ ...base, addOns: [{ name: 'X', description: 'Y' }] }).addOns[0]?.orders).toEqual([]);
  });

  it('validates add-on orders like board orders', () => {
    const result = schema.safeParse({
      ...base,
      addOns: [{ name: 'X', description: 'Y', orders: [{ ...order, url: 'http://insecure.example' }] }],
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path.slice(0, 3)).toEqual(['addOns', 0, 'orders']);
  });

  it('rejects unknown providers, order kinds, and non-https URLs', () => {
    const bad = (o: object) => schema.safeParse({ ...base, orders: [{ ...order, ...o }] }).success;
    expect(bad({ provider: 'oshpark' })).toBe(false);
    expect(bad({ kind: 'kit' })).toBe(false);
    expect(bad({ url: 'http://www.pcbway.com/x' })).toBe(false);
    expect(bad({ url: 'not a url' })).toBe(false);
  });

  it('checks the repo format and that links have a repo', () => {
    expect(schema.safeParse({ ...base, repo: 'PunderWorks/CANBridge' }).success).toBe(true);
    expect(schema.safeParse({ ...base, repo: 'CANBridge' }).success).toBe(false);
    const linksOnly = schema.safeParse({ ...base, links: { bom: 'hardware/bom.csv' } });
    expect(linksOnly.success).toBe(false);
    expect(linksOnly.error?.issues[0]?.path).toEqual(['repo']);
  });

  it('rejects docsFrom together with docsRef', () => {
    expect(schema.safeParse({ ...base, docsFrom: 'amidala' }).success).toBe(true);
    const both = schema.safeParse({ ...base, repo: 'o/r', docsRef: 'v1', docsFrom: 'amidala' });
    expect(both.success).toBe(false);
    expect(both.error?.issues[0]?.path).toEqual(['docsFrom']);
  });

  it('requires alt text on every image', () => {
    expect(schema.safeParse({ ...base, images: [{ src: './a.jpg' }] }).success).toBe(false);
    expect(schema.safeParse({ ...base, images: [{ src: './a.jpg', alt: 'Top of the board' }] }).success).toBe(true);
  });

  it('treats images as photos unless marked as renders', () => {
    const board = schema.parse({
      ...base,
      images: [
        { src: './a.jpg', alt: 'Top of the board' },
        { src: './b.png', alt: 'Render of the top', kind: 'render' },
      ],
    });
    expect(board.images.map((i) => i.kind)).toEqual(['photo', 'render']);
    expect(
      schema.safeParse({ ...base, images: [{ src: './a.jpg', alt: 'Top', kind: 'sketch' }] }).success,
    ).toBe(false);
  });

  it('gives add-ons their own images, with alt text required', () => {
    const addOn = { name: 'XBee Carrier', description: 'Carries the XBee.' };
    expect(schema.parse({ ...base, addOns: [addOn] }).addOns[0]?.images).toEqual([]);
    const withImage = schema.parse({
      ...base,
      addOns: [{ ...addOn, images: [{ src: './x.png', alt: 'Render of the carrier', kind: 'render' }] }],
    });
    expect(withImage.addOns[0]?.images[0]).toMatchObject({ kind: 'render' });
    expect(
      schema.safeParse({ ...base, addOns: [{ ...addOn, images: [{ src: './x.png' }] }] }).success,
    ).toBe(false);
  });
});

describe('orderSchema files', () => {
  const files = {
    path: 'PCB/regulator/production/regulator-v1.zip',
    ref: 'de3b3dd',
    width: 55.5,
    height: 46,
    layers: 2,
  };
  const bare = { kind: 'bare-pcb', provider: 'jlcpcb', files };
  const board = (o: object, extra: object = {}) =>
    schema.safeParse({ ...base, repo: 'PunderWorks/PowerBoards', orders: [o], ...extra });

  it('accepts a bare-PCB order with files and a variant', () => {
    const result = board({ ...bare, variant: 'Inline' });
    expect(result.success).toBe(true);
    expect(result.data?.orders[0]).toMatchObject({ files, variant: 'Inline' });
  });

  it('takes an optional note, but not an empty one', () => {
    const note = 'Set Assembly side(s) to Both sides.';
    expect(board({ ...bare, note }).data?.orders[0]?.note).toBe(note);
    expect(board({ ...bare, note: '' }).success).toBe(false);
  });

  it('needs exactly one of url and files', () => {
    expect(board({ kind: 'bare-pcb', provider: 'jlcpcb' }).success).toBe(false);
    expect(board({ ...bare, url: 'https://jlcpcb.com/x' }).success).toBe(false);
  });

  it('only uploads files for a bare PCB', () => {
    const result = board({ ...bare, kind: 'assembled' });
    expect(result.error?.issues[0]?.path).toEqual(['orders', 0, 'files']);
  });

  it('needs a zip path, a size, and a whole layer count', () => {
    expect(board({ ...bare, files: { ...files, path: 'PCB/gerbers/' } }).success).toBe(false);
    expect(board({ ...bare, files: { ...files, path: '/abs.zip' } }).success).toBe(false);
    expect(board({ ...bare, files: { ...files, width: 0 } }).success).toBe(false);
    expect(board({ ...bare, files: { ...files, layers: 1.5 } }).success).toBe(false);
  });

  it('needs a repo for files, on the board or an add-on', () => {
    const noRepo = schema.safeParse({ ...base, orders: [bare] });
    expect(noRepo.error?.issues[0]?.path).toEqual(['repo']);
    const addOn = schema.safeParse({ ...base, addOns: [{ name: 'X', description: 'Y', orders: [bare] }] });
    expect(addOn.error?.issues[0]?.path).toEqual(['repo']);
  });
});

describe('formatCost', () => {
  it('drops cents for whole amounts and keeps them otherwise', () => {
    expect(formatCost({ amount: 45, currency: 'USD' })).toBe('~$45');
    expect(formatCost({ amount: 7.5, currency: 'USD' })).toBe('~$7.50');
  });

  it('uses the currency given', () => {
    expect(formatCost({ amount: 40, currency: 'EUR' })).toBe('~€40');
  });
});

describe('formatAsOf', () => {
  it('formats month and year without shifting date-only values across time zones', () => {
    expect(formatAsOf(new Date('2026-12-01'))).toBe('Dec 2026');
  });
});

describe('lowestCost', () => {
  const cost = (amount: number, currency = 'USD') => ({ amount, currency, asOf: new Date('2026-12-01') });
  const o = (estimatedCost?: ReturnType<typeof cost>): Order => ({
    kind: 'bare-pcb',
    provider: 'jlcpcb',
    url: 'https://jlcpcb.com/x',
    ...(estimatedCost ? { estimatedCost } : {}),
  });

  it('returns the cheapest estimate and skips orders without one', () => {
    expect(lowestCost([o(cost(45)), o(), o(cost(8))])?.amount).toBe(8);
  });

  it('returns undefined when no order has an estimate', () => {
    expect(lowestCost([o(), o()])).toBeUndefined();
    expect(lowestCost([])).toBeUndefined();
  });

  it('does not compare across currencies', () => {
    expect(lowestCost([o(cost(45)), o(cost(5, 'EUR'))])?.amount).toBe(45);
  });
});

describe('githubUrl', () => {
  const repo = 'PunderWorks/CANBridge';

  it('links to the repo, pinned to a ref when given', () => {
    expect(githubUrl(repo)).toBe('https://github.com/PunderWorks/CANBridge');
    expect(githubUrl(repo, undefined, 'v1.2.0')).toBe('https://github.com/PunderWorks/CANBridge/tree/v1.2.0');
  });

  it('uses blob for files and tree for folders', () => {
    expect(githubUrl(repo, 'hardware/bom.csv', 'v1.2.0')).toBe(
      'https://github.com/PunderWorks/CANBridge/blob/v1.2.0/hardware/bom.csv',
    );
    expect(githubUrl(repo, '/firmware/', 'v1.2.0')).toBe(
      'https://github.com/PunderWorks/CANBridge/tree/v1.2.0/firmware',
    );
  });

  it('falls back to the default branch without a ref', () => {
    expect(githubUrl(repo, 'docs/assembly.md')).toBe(
      'https://github.com/PunderWorks/CANBridge/blob/HEAD/docs/assembly.md',
    );
  });
});

describe('statusLabel', () => {
  it('names each status for the page', () => {
    expect(statusLabel('available')).toBe('Available');
    expect(statusLabel('early-access')).toBe('Early access');
    expect(statusLabel('coming-soon')).toBe('Coming soon');
    expect(statusLabel('retired')).toBe('Retired');
  });
});

describe('compareBoards', () => {
  it('sorts by status, then sortOrder, then name', () => {
    const boards = [
      { name: 'Retired', status: 'retired', sortOrder: 1 },
      { name: 'Zeta', status: 'available', sortOrder: 5 },
      { name: 'Soon', status: 'coming-soon', sortOrder: 0 },
      { name: 'Beta', status: 'early-access', sortOrder: 0 },
      { name: 'Alpha', status: 'available', sortOrder: 5 },
      { name: 'First', status: 'available', sortOrder: 1 },
    ] as const;
    expect([...boards].sort(compareBoards).map((b) => b.name)).toEqual([
      'First',
      'Alpha',
      'Zeta',
      'Beta',
      'Soon',
      'Retired',
    ]);
  });
});

describe('providerList', () => {
  const o = (provider: 'pcbway' | 'jlcpcb') => ({ provider });

  it('names each provider once, in order', () => {
    expect(providerList([o('pcbway')])).toBe('PCBWay');
    expect(providerList([o('pcbway'), o('jlcpcb'), o('pcbway')])).toBe('PCBWay and JLCPCB');
  });

  it('is empty with no orders', () => {
    expect(providerList([])).toBe('');
  });
});

describe('formatList', () => {
  it('joins two names with "and" and three or more with a serial comma', () => {
    expect(formatList([])).toBe('');
    expect(formatList(['PCBWay'])).toBe('PCBWay');
    expect(formatList(['PCBWay', 'JLCPCB'])).toBe('PCBWay and JLCPCB');
    expect(formatList(['PCBWay', 'JLCPCB', 'OSH Park'])).toBe('PCBWay, JLCPCB, and OSH Park');
  });
});

describe('resolveRelated', () => {
  const all = [{ id: 'amidala' }, { id: 'amidala-lite' }, { id: 'snips' }];

  it('returns related boards in the order listed, skipping the board itself', () => {
    expect(resolveRelated('amidala', ['snips', 'amidala', 'amidala-lite'], all).map((b) => b.id)).toEqual([
      'snips',
      'amidala-lite',
    ]);
  });

  it('throws on unknown slugs, naming the board and the slugs', () => {
    expect(() => resolveRelated('amidala', ['snipz', 'nope'], all)).toThrow(
      'Board "amidala" lists unknown related boards: snipz, nope',
    );
  });
});

describe('featureBoards', () => {
  type S = 'available' | 'coming-soon' | 'retired';
  const b = (name: string, status: S, sortOrder: number, featurePage?: string) => ({
    id: name.toLowerCase(),
    data: { name, status, sortOrder, featurePage },
  });
  const boards = [
    b('Lite', 'coming-soon', 20, '/amidala/'),
    b('Snips', 'coming-soon', 30, '/snips/'),
    b('Amidala', 'coming-soon', 10, '/amidala/'),
    b('Old', 'retired', 1, '/amidala/'),
    b('Sense', 'available', 50),
  ];

  it('returns the boards toured on a page, in storefront order, skipping retired ones', () => {
    expect(featureBoards(boards, '/amidala/').map((x) => x.id)).toEqual(['amidala', 'lite']);
    expect(featureBoards(boards, '/snips/').map((x) => x.id)).toEqual(['snips']);
  });

  it('is empty for a page no board names', () => {
    expect(featureBoards(boards, '/nope/')).toEqual([]);
  });
});

describe('landingBoards', () => {
  type S = 'available' | 'coming-soon' | 'retired';
  const b = (name: string, status: S, sortOrder: number, featured = false) => ({
    id: name.toLowerCase(),
    data: { name, status, sortOrder, featured },
  });
  const boards = [
    b('Snips', 'coming-soon', 30, true),
    b('Amidala', 'coming-soon', 10, true),
    b('Old', 'retired', 1, true),
    b('Vocalizer', 'coming-soon', 80),
    b('Bridge', 'available', 70),
    b('Regulator', 'coming-soon', 100),
    b('Sense', 'coming-soon', 50),
  ];

  it('spotlights featured boards in storefront order, skipping retired ones', () => {
    expect(landingBoards(boards).featured.map((x) => x.id)).toEqual(['amidala', 'snips']);
  });

  it('fills "more" with the next non-featured boards, available first', () => {
    expect(landingBoards(boards).more.map((x) => x.id)).toEqual(['bridge', 'sense', 'vocalizer']);
    expect(landingBoards(boards, 1).more.map((x) => x.id)).toEqual(['bridge']);
  });

  it('does not reorder the input', () => {
    const copy = [...boards];
    landingBoards(boards);
    expect(boards).toEqual(copy);
  });
});

describe('docsBoardFor', () => {
  const amidala = { id: 'amidala', data: { docsRef: 'v1.4.1' } };
  const lite = { id: 'amidala-lite', data: { docsFrom: 'amidala' } };
  const power = { id: 'power', data: {} };
  const all = [amidala, lite, power];

  it('uses the board itself when it has a docsRef', () => {
    expect(docsBoardFor(amidala, all)).toBe('amidala');
  });

  it('follows docsFrom to the board that owns the docs', () => {
    expect(docsBoardFor(lite, all)).toBe('amidala');
  });

  it('returns undefined for a board without docs', () => {
    expect(docsBoardFor(power, all)).toBeUndefined();
  });

  it('returns undefined while the docsFrom board has no docs yet', () => {
    expect(docsBoardFor({ id: 'x', data: { docsFrom: 'power' } }, all)).toBeUndefined();
  });

  it('throws when docsFrom names an unknown board', () => {
    expect(() => docsBoardFor({ id: 'x', data: { docsFrom: 'nope' } }, all)).toThrow(
      'Board "x" has docsFrom "nope", which is not a board',
    );
  });
});

describe('externalDocsUrl', () => {
  const wiki = 'https://github.com/PunderWorks/Amidala/wiki';
  const amidala = { id: 'amidala', data: { docsUrl: wiki } };
  const lite = { id: 'amidala-lite', data: { docsFrom: 'amidala' } };
  const snips = { id: 'snips', data: {} };
  const all = [amidala, lite, snips];

  it("returns the board's own docs URL", () => {
    expect(externalDocsUrl(amidala, all)).toBe(wiki);
  });

  it('follows docsFrom to a board with external docs', () => {
    expect(externalDocsUrl(lite, all)).toBe(wiki);
  });

  it('is undefined for boards without external docs', () => {
    expect(externalDocsUrl(snips, all)).toBeUndefined();
    expect(externalDocsUrl({ data: { docsFrom: 'snips' } }, all)).toBeUndefined();
  });
});

describe('boardSchema docsUrl', () => {
  const wiki = 'https://github.com/PunderWorks/Amidala/wiki';

  it('accepts an https docs URL on its own', () => {
    expect(schema.parse({ ...base, docsUrl: wiki }).docsUrl).toBe(wiki);
    expect(schema.safeParse({ ...base, docsUrl: 'http://example.com/wiki' }).success).toBe(false);
  });

  it('rejects docsUrl alongside docsRef or docsFrom', () => {
    expect(schema.safeParse({ ...base, repo: 'PunderWorks/Amidala', docsUrl: wiki, docsRef: 'v1' }).success).toBe(false);
    expect(schema.safeParse({ ...base, docsUrl: wiki, docsFrom: 'amidala' }).success).toBe(false);
  });
});

describe('boardSchema links and extras', () => {
  const repo = 'PunderWorks/SnipsControllers';

  it('accepts parts, standoff, and extras alongside a repo', () => {
    const board = schema.parse({
      ...base,
      repo,
      links: { parts: 'shell/v2.x/ASSEMBLY.md#parts-to-buy', standoff: 'standoff/' },
      extras: [{ label: 'Printable carrying case', path: 'case/' }],
    });
    expect(board.links).toEqual({ parts: 'shell/v2.x/ASSEMBLY.md#parts-to-buy', standoff: 'standoff/' });
    expect(board.extras[0]).toEqual({ label: 'Printable carrying case', path: 'case/' });
  });

  it('needs a repo for extras and add-on links, not just board links', () => {
    expect(schema.safeParse({ ...base, extras: [{ label: 'Case', path: 'case/' }] }).success).toBe(false);
    const addOn = { name: 'XBee Carrier', description: 'Carries the XBee.', links: { bom: 'bom.csv' } };
    expect(schema.safeParse({ ...base, addOns: [addOn] }).success).toBe(false);
    expect(schema.parse({ ...base, repo, addOns: [addOn] }).addOns[0]?.links).toEqual({ bom: 'bom.csv' });
  });

  it('requires a label and path on every extra', () => {
    expect(schema.safeParse({ ...base, repo, extras: [{ path: 'case/' }] }).success).toBe(false);
    expect(schema.safeParse({ ...base, repo, extras: [{ label: 'Case' }] }).success).toBe(false);
  });
});

describe('buildLinks', () => {
  const repo = 'PunderWorks/PowerBoards';
  const gh = 'https://github.com/PunderWorks/PowerBoards';

  it('lists the links a board has, in page order', () => {
    const links = buildLinks(repo, {
      firmware: 'src/',
      bom: 'PCB/regulator/production/bom/',
      parts: 'PCB/regulator/README.md#what-to-buy',
      standoff: 'standoffs/',
    });
    expect(links).toEqual([
      { label: 'Firmware', href: `${gh}/tree/HEAD/src` },
      { label: 'Parts to buy', href: `${gh}/blob/HEAD/PCB/regulator/README.md#what-to-buy` },
      { label: 'Bill of materials (BOM)', href: `${gh}/tree/HEAD/PCB/regulator/production/bom` },
      { label: 'Printable standoff', href: `${gh}/tree/HEAD/standoffs` },
    ]);
  });

  it('pins links to a ref, and is empty without links', () => {
    expect(buildLinks(repo, { assembly: 'ASSEMBLY.md' }, 'v1.0.0')).toEqual([
      { label: 'Assembly instructions', href: `${gh}/blob/v1.0.0/ASSEMBLY.md` },
    ]);
    expect(buildLinks(repo, {})).toEqual([]);
  });
});

describe('boardLinks', () => {
  const repo = 'PunderWorks/SnipsControllers';
  const gh = `https://github.com/${repo}`;
  const all = {
    standoff: 'standoff/',
    bom: 'bom.csv',
    assembly: 'ASSEMBLY.md',
    parts: 'ASSEMBLY.md#parts-to-buy',
    firmware: 'src/',
  };

  it('lists every link in the same order, leaving the standoff for the printables', () => {
    expect(boardLinks(repo, all, { docsHref: '/docs/snips/' }).map((l) => l.label)).toEqual([
      'Documentation',
      'Firmware',
      'Parts to buy',
      'Assembly instructions',
      'Bill of materials (BOM)',
      'Source on GitHub',
      'File an issue',
    ]);
  });

  it('links the firmware installer in place of the firmware source', () => {
    const installer = 'https://punderworks.github.io/SnipsControllers/';
    const links = boardLinks(repo, all, { firmwareInstaller: installer });
    expect(links[0]).toEqual({ label: 'Install firmware', href: installer });
    expect(links.some((l) => l.label === 'Firmware')).toBe(false);
  });

  it('always links the source and issue tracker, pinning the source to the ref', () => {
    expect(boardLinks(repo, {}, { ref: 'v2.0.0' })).toEqual([
      { label: 'Source on GitHub', href: `${gh}/tree/v2.0.0` },
      { label: 'File an issue', href: `${gh}/issues/new` },
    ]);
  });
});

describe('printableLinks', () => {
  const repo = 'PunderWorks/SnipsControllers';
  const gh = `https://github.com/${repo}`;

  it('lists the standoff first, then the extras with their descriptions', () => {
    const extras = [
      { label: 'Printable carrying case', path: 'case/', description: 'Carries both controllers.' },
      { label: 'Solder jigs', path: 'jigs/' },
    ];
    expect(printableLinks(repo, { standoff: 'standoff/', bom: 'bom.csv' }, extras, 'v1')).toEqual([
      { label: 'Printable standoff', href: `${gh}/tree/v1/standoff` },
      { label: 'Printable carrying case', href: `${gh}/tree/v1/case`, description: 'Carries both controllers.' },
      { label: 'Solder jigs', href: `${gh}/tree/v1/jigs` },
    ]);
  });

  it('is empty with no standoff or extras', () => {
    expect(printableLinks(repo, { bom: 'bom.csv' }, [])).toEqual([]);
  });
});

describe('boardSchema firmwareInstaller', () => {
  it('accepts an https URL only', () => {
    const url = 'https://punderworks.github.io/SnipsControllers/';
    expect(schema.parse({ ...base, firmwareInstaller: url }).firmwareInstaller).toBe(url);
    expect(schema.safeParse({ ...base, firmwareInstaller: 'http://example.com/' }).success).toBe(false);
  });
});

describe('boardSchema featurePage', () => {
  it('accepts a site path with a trailing slash', () => {
    expect(schema.parse({ ...base, featurePage: '/amidala/' }).featurePage).toBe('/amidala/');
    expect(schema.parse({ ...base, featurePage: '/boards/snips-tour/' }).featurePage).toBe('/boards/snips-tour/');
    expect(schema.parse(base).featurePage).toBeUndefined();
  });

  it('rejects full URLs, missing slashes, and other paths', () => {
    for (const featurePage of ['https://punderworks.com/amidala/', '/amidala', 'amidala/', '/', '//evil.com/']) {
      expect(schema.safeParse({ ...base, featurePage }).success, featurePage).toBe(false);
    }
  });
});

describe('boardSchema demoUrl', () => {
  it('accepts an https URL only', () => {
    const url = 'https://punderworks.github.io/Amidala/demo/';
    expect(schema.parse({ ...base, demoUrl: url }).demoUrl).toBe(url);
    expect(schema.safeParse({ ...base, demoUrl: 'http://example.com/' }).success).toBe(false);
  });
});

describe('boardSchema logo', () => {
  it('is optional, and not monochrome unless marked', () => {
    expect(schema.parse(base).logo).toBeUndefined();
    expect(schema.parse({ ...base, logo: { src: './logos/snips.svg' } }).logo).toEqual({
      src: './logos/snips.svg',
      monochrome: false,
    });
    expect(schema.parse({ ...base, logo: { src: './logos/amidala.png', monochrome: true } }).logo?.monochrome).toBe(true);
  });

  it('needs a src', () => {
    expect(schema.safeParse({ ...base, logo: { monochrome: true } }).success).toBe(false);
  });
});

describe('addOnAnchor', () => {
  it('makes a URL-safe anchor from the name', () => {
    expect(addOnAnchor('XBee Carrier')).toBe('xbee-carrier');
    expect(addOnAnchor('  Café / Relay #2 ')).toBe('cafe-relay-2');
  });

  it('rejects add-ons whose anchors clash or are empty', () => {
    const addOn = (name: string) => ({ name, description: 'Y' });
    const clash = schema.safeParse({ ...base, addOns: [addOn('XBee Carrier'), addOn('xbee carrier')] });
    expect(clash.error?.issues[0]?.path).toEqual(['addOns', 1, 'name']);
    expect(schema.safeParse({ ...base, addOns: [addOn('***')] }).success).toBe(false);
    expect(schema.safeParse({ ...base, addOns: [addOn('XBee Carrier'), addOn('Relay')] }).success).toBe(true);
  });
});

describe('addOnSchema recommended', () => {
  it('defaults to false and accepts true', () => {
    const addOn = { name: 'XBee Carrier', description: 'Y' };
    expect(schema.parse({ ...base, addOns: [addOn] }).addOns[0]?.recommended).toBe(false);
    expect(schema.parse({ ...base, addOns: [{ ...addOn, recommended: true }] }).addOns[0]?.recommended).toBe(true);
  });
});

describe('boardSchema quantity', () => {
  it('accepts a count of two or more, on a board or an add-on', () => {
    const quantity = { count: 2, note: 'one for each controller' };
    const board = schema.parse({ ...base, quantity, addOns: [{ name: 'X', description: 'Y', quantity }] });
    expect(board.quantity).toEqual(quantity);
    expect(board.addOns[0]?.quantity).toEqual(quantity);
  });

  it('rejects a count below two, or not whole', () => {
    expect(schema.safeParse({ ...base, quantity: { count: 1 } }).success).toBe(false);
    expect(schema.safeParse({ ...base, quantity: { count: 2.5 } }).success).toBe(false);
  });
});

describe('early access', () => {
  const order = { kind: 'assembled', provider: 'pcbway', url: 'https://www.pcbway.com/project/x' };

  it('can be ordered, like an available board', () => {
    expect(isOrderable('early-access')).toBe(true);
    expect(isOrderable('available')).toBe(true);
    expect(isOrderable('coming-soon')).toBe(false);
    expect(isOrderable('retired')).toBe(false);
  });

  it('needs an order option', () => {
    const result = schema.safeParse({ ...base, status: 'early-access' });
    expect(result.error?.issues[0]?.message).toBe('A board that is early-access needs at least one order option');
    expect(schema.safeParse({ ...base, status: 'early-access', orders: [order] }).success).toBe(true);
  });
});

describe('imageTag', () => {
  it('tags renders and screenshots, but not photos', () => {
    expect(imageTag('photo')).toBeUndefined();
    expect(imageTag('render')).toBe('Render');
    expect(imageTag('screenshot')).toBe('Screenshot');
  });
});
