import { describe, expect, it } from 'vitest';
import ButtonLink from './ButtonLink.astro';
import { render } from '../test/render.js';

describe('ButtonLink', () => {
  it('adds a decorative arrow to an outside link', async () => {
    const html = await render(ButtonLink, { props: { href: 'https://example.test/', label: 'GitHub' } });
    const arrow = html.querySelector('[aria-hidden="true"]');
    expect(html.querySelector('a.button').textContent).toContain('GitHub');
    expect(arrow.textContent).toBe(' →');
  });

  it('has no arrow on a link within the site', async () => {
    const html = await render(ButtonLink, { props: { href: '/', label: 'Go Home' } });
    expect(html.querySelector('a.button').textContent).toBe('Go Home');
  });
});
