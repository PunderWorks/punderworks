import { describe, expect, it } from 'vitest';
import type { Order } from './boards';
import { buttonLabel, helpLines, howItWorks, orderGroups, orderNotes, quantityLine } from './order-options';

const files = { path: 'a.zip', ref: 'v1', width: 10, height: 10, layers: 2 };
const asOf = new Date('2026-12-01');
const bare = (provider: Order['provider'], variant?: string, amount?: number): Order => ({
  kind: 'bare-pcb',
  provider,
  files,
  ...(variant ? { variant } : {}),
  ...(amount ? { estimatedCost: { amount, currency: 'USD', asOf } } : {}),
});
const assembled: Order = { kind: 'assembled', provider: 'pcbway', url: 'https://www.pcbway.com/project/x' };

describe('orderGroups', () => {
  it('groups by variant, labelled by variant alone when every group is a bare PCB', () => {
    const groups = orderGroups([
      bare('pcbway', 'Standard'),
      bare('jlcpcb', 'Standard'),
      bare('pcbway', 'Inline'),
      bare('jlcpcb', 'Inline'),
    ]);
    expect(groups.map((g) => g.label)).toEqual(['Standard', 'Inline']);
    expect(groups[1]!.orders.map((o) => o.provider)).toEqual(['pcbway', 'jlcpcb']);
  });

  it('labels by kind when there are no variants', () => {
    const groups = orderGroups([assembled, bare('pcbway'), bare('jlcpcb')]);
    expect(groups.map((g) => g.label)).toEqual(['Assembled', 'Bare PCB']);
  });

  it('names both kind and variant when both differ', () => {
    expect(orderGroups([assembled, bare('jlcpcb', 'Inline')]).map((g) => g.label)).toEqual([
      'Assembled',
      'Bare PCB (Inline)',
    ]);
  });

  it('gives one group for a single option, and none for no orders', () => {
    expect(orderGroups([bare('pcbway'), bare('jlcpcb')])).toHaveLength(1);
    expect(orderGroups([])).toEqual([]);
  });

  it("carries each group's lowest estimate", () => {
    const [group] = orderGroups([bare('pcbway', undefined, 8), bare('jlcpcb', undefined, 5)]);
    expect(group!.cost?.amount).toBe(5);
    expect(orderGroups([bare('pcbway')])[0]!.cost).toBeUndefined();
  });
});

describe('buttonLabel', () => {
  it('names only the provider', () => {
    expect(buttonLabel('pcbway')).toBe('Order on PCBWay');
    expect(buttonLabel('jlcpcb')).toBe('Order on JLCPCB');
  });
});

describe('howItWorks', () => {
  it('explains each way of ordering', () => {
    expect(howItWorks(bare('pcbway'))).toBe('uploads the board files and opens your quote, ready to check out.');
    expect(howItWorks(bare('jlcpcb'))).toMatch(/^downloads the board files and opens JLCPCB's quote page/);
    expect(howItWorks(assembled)).toBe("opens the board's project page, where you order it assembled.");
    expect(howItWorks({ kind: 'bare-pcb', provider: 'jlcpcb', url: 'https://jlcpcb.com/x' })).toBe(
      "opens the board's order page.",
    );
  });
});

describe('helpLines', () => {
  it('lists each provider and way of ordering once, in order', () => {
    const lines = helpLines([bare('pcbway', 'A'), bare('jlcpcb', 'A'), bare('pcbway', 'B'), assembled]);
    expect(lines.map((l) => l.label)).toEqual(['Order on PCBWay', 'Order on JLCPCB', 'Order on PCBWay']);
    expect(lines[2]!.text).toMatch(/assembled/);
  });
});

describe('quantityLine', () => {
  it('says how many to order, and why', () => {
    expect(quantityLine({ count: 2, note: 'one for each controller' }, 'assembled')).toBe(
      'Order 2 assembled boards, one for each controller.',
    );
    expect(quantityLine({ count: 3 }, 'bare-pcb')).toBe('Order 3 boards.');
  });
});

describe('orderNotes', () => {
  it('lists each note once, in order, skipping orders without one', () => {
    const note = (text: string): Order => ({ ...assembled, note: text });
    expect(orderNotes([note('Both sides.'), assembled, note('Both sides.'), note('Black mask.')])).toEqual([
      'Both sides.',
      'Black mask.',
    ]);
    expect(orderNotes([assembled])).toEqual([]);
  });
});
