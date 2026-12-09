import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { boardSchema } from './lib/boards';
import { githubDocsLoader } from './lib/docs/loader';
import { docSchema } from './lib/docs/schema';
import { faqSchema } from './lib/faq';

const boards = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/boards' }),
  schema: ({ image }) => boardSchema(image),
});

const faq = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/faq' }),
  schema: faqSchema,
});

/** Pulled from each board's GitHub repo at its docsRef. See src/lib/docs/. */
const docs = defineCollection({
  loader: githubDocsLoader({ boardsDir: './src/content/boards' }),
  schema: docSchema,
});

export const collections = { boards, faq, docs };
