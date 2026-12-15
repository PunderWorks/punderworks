/**
 * What the order box on a board page shows: a selector of options (kind and
 * variant), the providers to order each option from, and the "How ordering
 * works" help. No DOM, so it can be tested; the markup lives in
 * src/components/OrderOptions.astro.
 */
import { kindLabel, lowestCost, type Cost, type Order, type OrderKind, type Quantity } from './boards';
import { canUpload } from './fab-order';
import { providerName, type ProviderId } from './providers';

/** One choice in the selector, e.g. "Inline", with the orders that buy it. */
export interface OrderGroup {
  label: string;
  orders: Order[];
  /** Lowest estimate across the group's providers, if any. */
  cost?: Cost | undefined;
}

/**
 * Groups orders by kind and variant, keeping the order they're listed in.
 * Labels name only what differs between groups: "Standard" / "Inline" when
 * every group is a bare PCB, "Assembled" / "Bare PCB" when no group has a
 * variant, and "Bare PCB (Inline)" when both differ.
 */
export function orderGroups(orders: readonly Order[]): OrderGroup[] {
  const byKey = new Map<string, Order[]>();
  for (const order of orders) {
    const key = `${order.kind}\u0000${order.variant ?? ''}`;
    byKey.set(key, [...(byKey.get(key) ?? []), order]);
  }
  const groups = [...byKey.values()];
  const oneKind = new Set(groups.map((g) => g[0]!.kind)).size === 1;
  return groups.map((group) => {
    const { kind, variant } = group[0]!;
    let label = kindLabel(kind);
    if (variant) label = oneKind ? variant : `${label} (${variant})`;
    return { label, orders: group, cost: lowestCost(group) };
  });
}

/** Button text: "Order on PCBWay". */
export function buttonLabel(provider: ProviderId): string {
  return `Order on ${providerName(provider)}`;
}

/** What clicking an order's button does, for the help popover. */
export function howItWorks(order: Order): string {
  if (!order.files) {
    return order.kind === 'assembled'
      ? "opens the board's project page, where you order it assembled."
      : "opens the board's order page.";
  }
  return canUpload(order.provider)
    ? 'uploads the board files and opens your quote, ready to check out.'
    : `downloads the board files and opens ${providerName(order.provider)}'s quote page. Drop the zip on it to get your quote.`;
}

/** One help line per button label and way of ordering, in listed order: "Order on PCBWay" + what it does. */
export function helpLines(orders: readonly Order[]): { label: string; text: string }[] {
  const seen = new Set<string>();
  return orders.flatMap((order) => {
    const label = buttonLabel(order.provider);
    const text = howItWorks(order);
    const key = `${label}\u0000${text}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ label, text }];
  });
}

/**
 * The notes on an option's orders, each once, in listed order: steps the
 * buyer must not miss on the fab house's form. Shown above the buttons.
 */
export function orderNotes(orders: readonly Order[]): string[] {
  return [...new Set(orders.flatMap((order) => (order.note ? [order.note] : [])))];
}

/** "Order 2 assembled boards, one for each controller." Above the buttons when a build needs more than one. */
export function quantityLine(quantity: Quantity, kind: OrderKind): string {
  const what = kind === 'assembled' ? 'assembled boards' : 'boards';
  const why = quantity.note ? `, ${quantity.note}` : '';
  return `Order ${quantity.count} ${what}${why}.`;
}
