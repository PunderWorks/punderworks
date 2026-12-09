import { z } from 'astro/zod';

export const faqSchema = z.object({
  question: z.string().min(1),
  /** Position on the FAQ page; lower comes first. */
  order: z.number().int(),
  /** Shows a "Draft" label until Jess has written or approved the answer. */
  draft: z.boolean().default(false),
});

export type Faq = z.infer<typeof faqSchema>;

export function compareFaq(a: Pick<Faq, 'order' | 'question'>, b: Pick<Faq, 'order' | 'question'>): number {
  return a.order - b.order || a.question.localeCompare(b.question);
}
