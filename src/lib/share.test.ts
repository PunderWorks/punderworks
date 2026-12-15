import { describe, expect, it } from 'vitest';
import { boardDescription, howToOrder, MAX_DESCRIPTION, orList, pageTitle, shareFit } from './share';

describe('pageTitle', () => {
  it('appends the site name, or gives the home page the tagline', () => {
    expect(pageTitle('Snips Controllers')).toBe("Snips Controllers · Jessica's PunderWorks");
    expect(pageTitle()).toBe("Jessica's PunderWorks · Open-source droid PCBs at cost");
  });
});

describe('orList', () => {
  it('joins with "or", and a serial comma for three or more', () => {
    expect(orList(['PCBWay'])).toBe('PCBWay');
    expect(orList(['PCBWay', 'JLCPCB'])).toBe('PCBWay or JLCPCB');
    expect(orList(['A', 'B', 'C'])).toBe('A, B, or C');
  });
});

describe('howToOrder', () => {
  it('names each kind once, with its providers', () => {
    expect(howToOrder([{ kind: 'assembled', provider: 'pcbway' }])).toBe('order assembled on PCBWay');
    expect(
      howToOrder([
        { kind: 'bare-pcb', provider: 'pcbway' },
        { kind: 'bare-pcb', provider: 'jlcpcb' },
        { kind: 'bare-pcb', provider: 'pcbway' },
      ]),
    ).toBe('order the bare PCB on PCBWay or JLCPCB');
    expect(
      howToOrder([
        { kind: 'assembled', provider: 'pcbway' },
        { kind: 'bare-pcb', provider: 'jlcpcb' },
      ]),
    ).toBe('order assembled on PCBWay, or the bare PCB on JLCPCB');
  });
});

describe('boardDescription', () => {
  const orders = [{ kind: 'assembled', provider: 'pcbway' }] as const;

  it('says how to order an available board', () => {
    expect(boardDescription({ tagline: 'Dual wireless controllers with powerful options.', status: 'available', orders })).toBe(
      'Dual wireless controllers with powerful options. Open source, at cost: order assembled on PCBWay.',
    );
  });

  it('adds a full stop to a tagline without one', () => {
    expect(boardDescription({ tagline: 'CAN bus, without the wires', status: 'coming-soon', orders: [] })).toBe(
      'CAN bus, without the wires. Open source, and coming soon at cost.',
    );
  });

  it('says when a board is in early access', () => {
    expect(boardDescription({ tagline: 'Power sensing for droid builds.', status: 'early-access', orders })).toBe(
      'Power sensing for droid builds. Early access, open source, at cost: order assembled on PCBWay.',
    );
  });

  it('says when a board is retired', () => {
    expect(boardDescription({ tagline: 'Old board.', status: 'retired', orders })).toBe(
      'Old board. Open source; no longer sold.',
    );
  });

  it('shortens the ending, then drops it, to fit', () => {
    const long = `${'x'.repeat(100)}.`;
    const both = [
      { kind: 'assembled', provider: 'pcbway' },
      { kind: 'bare-pcb', provider: 'pcbway' },
      { kind: 'bare-pcb', provider: 'jlcpcb' },
    ] as const;
    expect(boardDescription({ tagline: long, status: 'available', orders: both })).toBe(`${long} Open source, at cost.`);
    const longer = `${'x'.repeat(MAX_DESCRIPTION - 5)}.`;
    expect(boardDescription({ tagline: longer, status: 'available', orders })).toBe(longer);
  });
});

describe('shareFit', () => {
  it('crops a landscape photo to fill the card', () => {
    expect(shareFit({ kind: 'photo', width: 2298, height: 1724 })).toBe('cover');
    expect(shareFit({ kind: 'photo', width: 1200, height: 630 })).toBe('cover');
  });

  it('shows a portrait photo, a panorama, or a render whole', () => {
    expect(shareFit({ kind: 'photo', width: 1800, height: 2400 })).toBe('contain');
    expect(shareFit({ kind: 'photo', width: 4000, height: 1000 })).toBe('contain');
    expect(shareFit({ kind: 'render', width: 2400, height: 1260 })).toBe('contain');
    expect(shareFit({ kind: 'screenshot', width: 2400, height: 1260 })).toBe('contain');
  });
});
