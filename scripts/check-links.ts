/**
 * Fails if any internal link or anchor in the built site is broken.
 * Usage: node scripts/check-links.ts dist
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { checkLinks } from './lib/link-check.ts';

const dist = process.argv[2] ?? 'dist';

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])),
  );
  return nested.flat();
}

const files = (await walk(dist)).map((f) => relative(dist, f).split(sep).join('/'));
const pages = new Map<string, string>();
for (const f of files.filter((f) => f.endsWith('.html'))) {
  pages.set(f, await readFile(join(dist, f), 'utf8'));
}

const problems = checkLinks(pages, new Set(files));
if (problems.length > 0) {
  console.error(`Found ${problems.length} broken internal link(s):`);
  for (const p of problems) console.error(`  ${p.page}: ${p.link} (${p.reason})`);
  process.exit(1);
}
console.log(`Checked ${pages.size} pages: no broken internal links.`);
