import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { boardSchema } from './lib/boards';
import { faqSchema } from './lib/faq';

const boards = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/boards' }),
  schema: ({ image }) => boardSchema(image),
});

const faq = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/faq' }),
  schema: faqSchema,
});

export const collections = { boards, faq };
