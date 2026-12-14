/**
 * Ordering a bare PCB by sending its fab files to the fab house, like an
 * "add to cart" button. No DOM here, so it can be tested; the button wiring
 * lives in src/components/OrderOptions.astro.
 *
 * - Providers with an `uploadUrl` (PCBWay): the browser fetches the zip from
 *   GitHub, uploads it the way PCBWay's KiCad plugin does, and opens the
 *   filled-in order page that comes back.
 * - Providers without one (JLCPCB): the browser downloads the zip and opens
 *   the quote page, where the buyer drops it.
 */
import type { FabFiles } from './boards';
import { PROVIDERS, type Provider, type ProviderId } from './providers';

/** URL of a file in a GitHub repo at `ref`, served raw (and readable cross-origin). */
export function rawFileUrl(repo: string, ref: string, path: string): string {
  const clean = path.replace(/^\/+/, '');
  return `https://raw.githubusercontent.com/${repo}/${encodeURIComponent(ref)}/${clean}`;
}

/** The file's name, for the download and the upload. */
export function fileName(path: string): string {
  return path.split('/').at(-1) ?? path;
}

/** What the order button needs at click time; serialised into a data attribute. */
export interface FabOrder {
  provider: ProviderId;
  zipUrl: string;
  fileName: string;
  width: number;
  height: number;
  layers: number;
}

export function fabOrder(provider: ProviderId, repo: string, files: FabFiles): FabOrder {
  return {
    provider,
    zipUrl: rawFileUrl(repo, files.ref, files.path),
    fileName: fileName(files.path),
    width: files.width,
    height: files.height,
    layers: files.layers,
  };
}

/** Whether a provider takes an upload (one click) or needs the buyer to drop the zip (two). */
export function canUpload(provider: ProviderId): boolean {
  return 'uploadUrl' in PROVIDERS[provider];
}

/** The multipart form PCBWay's KiCad plugin sends: the zip, board size in mm, and layer count. */
export function uploadForm(zip: Blob, order: FabOrder): FormData {
  const form = new FormData();
  form.append('upload[file]', zip, order.fileName);
  form.append('boardWidth', String(order.width));
  form.append('boardHeight', String(order.height));
  form.append('boardLayer', String(order.layers));
  return form;
}

/**
 * The order page from an upload's reply, `{ "redirect": "https://..." }`.
 * Throws unless it is an https page on the provider's own host, so a changed
 * or tampered reply can never send a buyer somewhere else.
 */
export function orderPageFrom(reply: unknown, host: string): string {
  const redirect = (reply as { redirect?: unknown } | null)?.redirect;
  if (typeof redirect !== 'string') throw new Error('The upload reply had no order page');
  let url: URL;
  try {
    url = new URL(redirect);
  } catch {
    throw new Error('The upload reply had no order page');
  }
  if (url.protocol !== 'https:' || url.host !== host) {
    throw new Error(`The upload reply pointed outside ${host}`);
  }
  return url.href;
}

/** Fetches the zip, failing on any non-OK reply rather than passing on an error page. */
export async function fetchZip(order: FabOrder, fetchFn: typeof fetch = fetch): Promise<Blob> {
  const res = await fetchFn(order.zipUrl);
  if (!res.ok) throw new Error(`Couldn't get ${order.fileName} (${res.status})`);
  return res.blob();
}

/**
 * Uploads the board's files and returns the filled-in order page. Throws if
 * the provider takes no uploads, or on any failure along the way.
 */
export async function uploadOrder(order: FabOrder, fetchFn: typeof fetch = fetch): Promise<string> {
  const p: Provider = PROVIDERS[order.provider];
  if (!p.uploadUrl || !p.orderHost) throw new Error(`${order.provider} doesn't take uploads`);
  const zip = await fetchZip(order, fetchFn);
  const res = await fetchFn(p.uploadUrl, { method: 'POST', body: uploadForm(zip, order) });
  if (!res.ok) throw new Error(`The upload failed (${res.status})`);
  return orderPageFrom(await res.json(), p.orderHost);
}
