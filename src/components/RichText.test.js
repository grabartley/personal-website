import { describe, expect, it } from 'vitest';
import RichText from './RichText.astro';
import { render } from '../test/render.js';

const segments = [
  'Read ',
  { text: 'the docs', href: 'https://docs.test/' },
  ' about ',
  { text: 'emphasis', emphasis: true },
  ' with ',
  { stat: 'github.yearsOnGitHub' },
  ' years since ',
  { stat: 'generatedAt', format: 'date' },
  { text: '.' },
];

describe('RichText', () => {
  it('renders the segments in order as one run of text', async () => {
    const html = await render(RichText, { props: { segments } });
    expect(html.textContent).toMatch(/^Read the docs \(opens in a new tab\) about emphasis with \d+ years since \w+ \d+, \d{4}\.$/);
  });

  it('renders links, emphasis and stats with the right elements', async () => {
    const html = await render(RichText, { props: { segments } });
    expect(html.querySelector('a').getAttribute('href')).toBe('https://docs.test/');
    expect(html.querySelector('em').textContent).toBe('emphasis');
    expect([...html.querySelectorAll('[data-stat]')].map((stat) => stat.dataset.stat)).toEqual([
      'github.yearsOnGitHub',
      'generatedAt',
    ]);
    expect(html.querySelector('[data-stat="generatedAt"]').dataset.statFormat).toBe('date');
  });
});
