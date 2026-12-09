import { describe, expect, it } from 'vitest';
import SiteFooter from './SiteFooter.astro';
import { render } from '../test/render.js';

describe('SiteFooter', () => {
  it('shows the name with a year the browser can refresh', async () => {
    const html = await render(SiteFooter);
    const year = html.querySelector('footer [data-current-year]');
    expect(year.textContent).toBe(String(new Date().getFullYear()));
    expect(year.parentElement.textContent).toBe(`Graham Bartley ${year.textContent}`);
  });

  it('credits the host with an outside link', async () => {
    const html = await render(SiteFooter);
    const link = html.querySelector('footer a');
    expect(link.getAttribute('href')).toBe('https://pages.github.com/');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.parentElement.textContent).toContain('Hosted by GitHub Pages');
  });
});
