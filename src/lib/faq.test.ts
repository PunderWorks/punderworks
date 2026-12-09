import { describe, expect, it } from 'vitest';
import { compareFaq, faqSchema } from './faq';

describe('faqSchema', () => {
  it('defaults draft to false', () => {
    expect(faqSchema.parse({ question: 'Why?', order: 1 }).draft).toBe(false);
  });

  it('requires a question and an integer order', () => {
    expect(faqSchema.safeParse({ question: '', order: 1 }).success).toBe(false);
    expect(faqSchema.safeParse({ question: 'Why?', order: 1.5 }).success).toBe(false);
    expect(faqSchema.safeParse({ question: 'Why?' }).success).toBe(false);
  });
});

describe('compareFaq', () => {
  it('sorts by order, then question', () => {
    const items = [
      { question: 'B', order: 2 },
      { question: 'Z', order: 1 },
      { question: 'A', order: 2 },
    ];
    expect([...items].sort(compareFaq).map((i) => i.question)).toEqual(['Z', 'A', 'B']);
  });
});
