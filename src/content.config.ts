import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { boardSchema } from './lib/boards';

const boards = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/boards' }),
  schema: ({ image }) => boardSchema(image),
});

export const collections = { boards };
