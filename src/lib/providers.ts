/**
 * Where boards can be ordered. Adding a fab house means adding an entry
 * here; no component or copy names a provider directly.
 */
export interface Provider {
  name: string;
  /** The fab house's instant-quote page, where a buyer can upload board files. */
  quoteUrl: string;
  /**
   * Where the board's files can be uploaded straight from the browser, giving
   * back a filled-in order page. PCBWay's is the address its KiCad plugin uses.
   * Without one, the buyer gets the files and uploads them on `quoteUrl`.
   */
  uploadUrl?: string;
  /** The host an upload's order page must be on, so the site never sends a buyer elsewhere. */
  orderHost?: string;
}

export const PROVIDERS = {
  pcbway: {
    name: 'PCBWay',
    quoteUrl: 'https://www.pcbway.com/orderonline.aspx',
    uploadUrl: 'https://www.pcbway.com/Common/KiCadUpFile/',
    orderHost: 'www.pcbway.com',
  },
  jlcpcb: {
    name: 'JLCPCB',
    quoteUrl: 'https://cart.jlcpcb.com/quote',
  },
} as const satisfies Record<string, Provider>;

export type ProviderId = keyof typeof PROVIDERS;

export const PROVIDER_IDS = Object.keys(PROVIDERS) as [ProviderId, ...ProviderId[]];

export function providerName(id: ProviderId): string {
  return PROVIDERS[id].name;
}
