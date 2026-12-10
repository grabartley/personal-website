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
  { text: ' years.' },
];

describe('RichText', () => {
  it('renders the segments in order as one run of text', async () => {
    const html = await render(RichText, { props: { segments } });
    expect(html.textContent).toMatch(/^Read the docs \(opens in a new tab\) about emphasis with \d+ years\.$/);
  });

  it('renders links, emphasis and stats with the right elements', async () => {
    const html = await render(RichText, { props: { segments } });
    expect(html.querySelector('a').getAttribute('href')).toBe('https://docs.test/');
    expect(html.querySelector('em').textContent).toBe('emphasis');
    expect(html.querySelector('[data-stat]').dataset.stat).toBe('github.yearsOnGitHub');
  });
});
