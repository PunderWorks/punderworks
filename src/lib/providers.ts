/**
 * Where boards can be ordered. Adding a fab house means adding an entry
 * here; no component or copy names a provider directly.
 */
export const PROVIDERS = {
  pcbway: { name: 'PCBWay' },
  jlcpcb: { name: 'JLCPCB' },
} as const satisfies Record<string, { name: string }>;

export type ProviderId = keyof typeof PROVIDERS;

export const PROVIDER_IDS = Object.keys(PROVIDERS) as [ProviderId, ...ProviderId[]];

export function providerName(id: ProviderId): string {
  return PROVIDERS[id].name;
}
