/**
 * Checks internal links in the built site: every root-relative href/src
 * must point at a file in dist/, and every #fragment at an id on the target
 * page. External links aren't fetched.
 */

export interface Problem {
  page: string;
  link: string;
  reason: string;
}

const ATTR = /\s(?:href|src)\s*=\s*"([^"]*)"/gi;
const ID = /\sid\s*=\s*"([^"]*)"/gi;
const SKIP = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

/** Every href and src in a page, decoded from HTML entities. */
export function extractLinks(html: string): string[] {
  return [...html.matchAll(ATTR)].map((m) => decodeEntities(m[1] ?? ''));
}

export function extractIds(html: string): Set<string> {
  return new Set([...html.matchAll(ID)].map((m) => decodeEntities(m[1] ?? '')));
}

function decodeEntities(s: string): string {
  return s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
}

/** The dist/ file paths a URL path could be served from, in order. */
export function candidateFiles(urlPath: string): string[] {
  const path = decodeURIComponent(urlPath).replace(/^\/+/, '');
  if (path === '' || path.endsWith('/')) return [`${path}index.html`];
  if (/\.[a-z0-9]+$/i.test(path)) return [path];
  return [`${path}/index.html`, `${path}.html`];
}

/** Which page in dist/ a page's own URL is, e.g. "boards/index.html" -> "/boards/". */
function pageUrl(file: string): string {
  return '/' + file.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
}

/**
 * Check every page. `pages` maps dist-relative HTML file paths to their
 * contents; `files` is every file in dist/.
 */
export function checkLinks(pages: ReadonlyMap<string, string>, files: ReadonlySet<string>): Problem[] {
  const ids = new Map<string, Set<string>>();
  const idsOf = (file: string) => {
    let set = ids.get(file);
    if (!set) {
      set = extractIds(pages.get(file) ?? '');
      ids.set(file, set);
    }
    return set;
  };

  const problems: Problem[] = [];
  for (const [page, html] of pages) {
    for (const link of new Set(extractLinks(html))) {
      if (link === '' || SKIP.test(link)) continue;
      const [rawPath = '', fragment] = link.split('#', 2);
      const pathOnly = rawPath.split('?')[0] ?? '';
      let target: string | undefined;
      if (pathOnly === '') {
        target = page;
      } else if (pathOnly.startsWith('/')) {
        target = candidateFiles(pathOnly).find((f) => files.has(f));
        if (!target) {
          problems.push({ page, link, reason: 'no such file in the build' });
          continue;
        }
      } else {
        const base = new URL(pageUrl(page), 'https://site.invalid');
        const resolved = new URL(pathOnly, base).pathname;
        target = candidateFiles(resolved).find((f) => files.has(f));
        if (!target) {
          problems.push({ page, link, reason: 'no such file in the build' });
          continue;
        }
      }
      if (fragment && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(fragment))) {
        problems.push({ page, link, reason: `no element with id "${fragment}" on ${target}` });
      }
    }
  }
  return problems;
}
