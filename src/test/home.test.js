import { describe, expect, it } from 'vitest';
import Home from '../pages/index.astro';
import { render } from './render.js';

const ids = ['about', 'press', 'experience', 'honours', 'projects', 'numbers', 'contact'];

describe('home page', () => {
  it('renders every section in order, each labelled by its heading', async () => {
    const html = await render(Home);
    const sections = [...html.querySelectorAll('main > section')];
    expect(sections.map((section) => section.id)).toEqual(ids);
    for (const section of sections) {
      expect(html.querySelector(`#${section.getAttribute('aria-labelledby')}`).tagName).toBe('H2');
    }
  });

  it('links the nav to the sections in the same order', async () => {
    const html = await render(Home);
    const hrefs = [...html.querySelectorAll('#nav-links a')].map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(ids.map((id) => `#${id}`));
  });

  it('has one main heading and the skip link target', async () => {
    const html = await render(Home);
    expect(html.querySelectorAll('h1')).toHaveLength(1);
    expect(html.querySelector('h1').textContent.trim()).toBe('Graham Bartley');
    expect(html.querySelector('.skip-link').getAttribute('href')).toBe('#main');
    expect(html.querySelector('main#main')).not.toBeNull();
  });
});
