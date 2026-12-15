/**
 * Page titles, descriptions, and link-preview (Open Graph) images. No DOM or
 * file access, so it can be tested; BaseLayout.astro writes the tags and
 * src/pages/share/[slug].jpg.ts draws the board images.
 */
import { providerName, type ProviderId } from './providers';
import { isOrderable, type BoardStatus, type ImageKind, type OrderKind } from './boards';

export const SITE_NAME = "Jessica's PunderWorks";
export const SITE_TAGLINE = 'Open-source droid PCBs at cost';

/** The size link previews use for a large image card. */
export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

/** Search results cut descriptions off at about this length. */
export const MAX_DESCRIPTION = 160;

/** "Snips Controllers · Jessica's PunderWorks", or the site name and tagline on the home page. */
export function pageTitle(title?: string): string {
  return title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} · ${SITE_TAGLINE}`;
}

/** "PCBWay", "PCBWay or JLCPCB", "A, B, or C". */
export function orList(names: readonly string[]): string {
  if (names.length <= 2) return names.join(' or ');
  return `${names.slice(0, -1).join(', ')}, or ${names.at(-1)}`;
}

/** "order assembled on PCBWay, or the bare PCB on PCBWay or JLCPCB". */
export function howToOrder(orders: readonly { kind: OrderKind; provider: ProviderId }[]): string {
  const byKind = new Map<OrderKind, ProviderId[]>();
  for (const { kind, provider } of orders) {
    const providers = byKind.get(kind) ?? [];
    if (!providers.includes(provider)) providers.push(provider);
    byKind.set(kind, providers);
  }
  const parts = [...byKind].map(([kind, providers]) => {
    const where = orList(providers.map(providerName));
    return kind === 'assembled' ? `assembled on ${where}` : `the bare PCB on ${where}`;
  });
  return `order ${parts.join(', or ')}`;
}

/**
 * A board page's description: its tagline, then how to get it. Falls back to
 * a shorter ending, then the tagline alone, to stay within MAX_DESCRIPTION.
 */
export function boardDescription(board: {
  tagline: string;
  status: BoardStatus;
  orders: readonly { kind: OrderKind; provider: ProviderId }[];
}): string {
  const tagline = /[.!?]$/.test(board.tagline) ? board.tagline : `${board.tagline}.`;
  const endings =
    isOrderable(board.status) && board.orders.length > 0
      ? board.status === 'early-access'
        ? [`Early access, open source, at cost: ${howToOrder(board.orders)}.`, 'Early access, open source, at cost.']
        : [`Open source, at cost: ${howToOrder(board.orders)}.`, 'Open source, at cost.']
      : board.status === 'retired'
        ? ['Open source; no longer sold.']
        : ['Open source, and coming soon at cost.', 'Coming soon.'];
  for (const ending of endings) {
    const text = `${tagline} ${ending}`;
    if (text.length <= MAX_DESCRIPTION) return text;
  }
  return tagline;
}

export type ShareFit = 'cover' | 'contain';

/** Most of a photo that may be cropped away to fill the share card. */
export const MAX_SHARE_CROP = 0.35;

/**
 * How a board image fills the share card: photos fill it (cropped) when
 * little is lost; renders, and photos much taller or wider than the card, are
 * shown whole on the site's background instead.
 */
export function shareFit(image: { kind: ImageKind; width: number; height: number }): ShareFit {
  if (image.kind !== 'photo') return 'contain';
  const card = SHARE_WIDTH / SHARE_HEIGHT;
  const aspect = image.width / image.height;
  const crop = aspect < card ? 1 - aspect / card : 1 - card / aspect;
  return crop <= MAX_SHARE_CROP ? 'cover' : 'contain';
}
