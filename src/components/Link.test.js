import { describe, expect, it } from 'vitest';
import Link from './Link.astro';
import { render } from '../test/render.js';

describe('Link', () => {
  it('opens an outside link in a new tab and says so to screen readers', async () => {
    const html = await render(Link, { props: { href: 'https://example.test/' }, slots: { default: 'Example' } });
    const link = html.querySelector('a');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noreferrer nofollow');
    expect(link.querySelector('.visually-hidden').textContent).toBe(' (opens in a new tab)');
  });

  it('keeps a link within the site plain', async () => {
    const html = await render(Link, { props: { href: '/', class: 'button' }, slots: { default: 'Home' } });
    const link = html.querySelector('a');
    expect(link.hasAttribute('target')).toBe(false);
    expect(link.className).toBe('button');
    expect(link.textContent).toBe('Home');
  });
});
