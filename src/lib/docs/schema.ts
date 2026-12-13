import { z } from 'astro/zod';

/** A doc page. `title`, `order`, and `description` come from its frontmatter. */
export const docSchema = z.object({
  board: z.string(),
  /** "" for docs/index.md, otherwise the file name without .md. */
  page: z.string(),
  repo: z.string(),
  ref: z.string(),
  title: z.string().min(1),
  /** The doc's own leading `# Heading`, shown as the page heading; title is used without one. */
  heading: z.string().min(1).optional(),
  /** Sidebar position; lower comes first. */
  order: z.number().int().default(100),
  description: z.string().optional(),
});

export function compareDocs(
  a: { page: string; order: number; title: string },
  b: { page: string; order: number; title: string },
): number {
  // The overview always comes first.
  if ((a.page === '') !== (b.page === '')) return a.page === '' ? -1 : 1;
  return a.order - b.order || a.title.localeCompare(b.title);
}
