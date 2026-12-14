/**
 * Checks every built page has the metadata search engines and link previews
 * need: a title, a description, Open Graph tags, and a 1200 × 630 preview
 * image that exists in dist/.
 */
export interface MetaProblem {
  page: string;
  reason: string;
}

const TITLE = /<title>([^<]*)<\/title>/i;
const META = /<meta\s+(?:name|property)\s*=\s*"([^"]+)"\s+content\s*=\s*"([^"]*)"/gi;

/** A page's <meta name|property="…" content="…"> tags, first value of each. */
export function extractMeta(html: string): Map<string, string> {
  const meta = new Map<string, string>();
  for (const [, key, value] of html.matchAll(META)) {
    if (key && !meta.has(key)) meta.set(key, value ?? '');
  }
  return meta;
}

const REQUIRED = ['description', 'og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'twitter:image:alt'];

export function checkMeta(pages: Map<string, string>, files: Set<string>, site: string): MetaProblem[] {
  const problems: MetaProblem[] = [];
  for (const [page, html] of pages) {
    const add = (reason: string) => problems.push({ page, reason });
    if (!TITLE.exec(html)?.[1]?.trim()) add('no <title>');
    const meta = extractMeta(html);
    for (const key of REQUIRED) if (!meta.get(key)?.trim()) add(`no ${key}`);
    if (meta.get('twitter:card') !== 'summary_large_image') add('twitter:card is not summary_large_image');
    if (meta.get('og:image:width') !== '1200' || meta.get('og:image:height') !== '630') {
      add('og:image is not marked 1200 × 630');
    }
    const image = meta.get('og:image');
    if (image) {
      if (!image.startsWith(`${site}/`)) add(`og:image is not on ${site}: ${image}`);
      else if (!files.has(decodeURI(image.slice(site.length + 1)))) add(`og:image is missing from the build: ${image}`);
    }
  }
  return problems;
}
