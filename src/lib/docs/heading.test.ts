import { describe, expect, it } from 'vitest';
import { splitLeadingHeading } from './heading';

describe('splitLeadingHeading', () => {
  it('takes a leading level-1 heading off the body', () => {
    expect(splitLeadingHeading('# Getting Started\n\nFollow this guide.\n')).toEqual({
      heading: 'Getting Started',
      body: 'Follow this guide.\n',
    });
  });

  it('skips blank lines before it, and drops closing hashes', () => {
    expect(splitLeadingHeading('\n\n# Snips wireless protocol ##\r\nText')).toEqual({
      heading: 'Snips wireless protocol',
      body: 'Text',
    });
  });

  it('handles a body that is only the heading', () => {
    expect(splitLeadingHeading('# Overview')).toEqual({ heading: 'Overview', body: '' });
  });

  it('leaves the body alone without a leading level-1 heading', () => {
    for (const body of ['Intro first.\n\n# Later\n', '## Section\n', '#hashtag\n', '#   \n', '    # code\n', '']) {
      expect(splitLeadingHeading(body)).toEqual({ body });
    }
  });
});
