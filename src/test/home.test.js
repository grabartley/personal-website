import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Home from '../pages/index.astro';
import palette from '../data/palette.json';
import { strip } from '../lib/meter.js';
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

  it('sets the meter digit strip once, on the root element', async () => {
    const page = await (await AstroContainer.create()).renderToString(Home);
    expect(page.match(/--strip:/g)).toHaveLength(1);
    expect(page).toContain(`<html lang="en" style="--strip: ${strip.replaceAll('"', '&quot;')}">`);
  });

  it('shows one live note under every stat list', async () => {
    const html = await render(Home);
    const lists = [...html.querySelectorAll('#projects dl.stats, #numbers dl.stats')];
    expect(lists.length).toBeGreaterThan(1);
    for (const list of lists) {
      expect(list.nextElementSibling.className).toContain('live-note');
    }
    expect(html.querySelectorAll('.live-note')).toHaveLength(lists.length);
    expect(new Set([...html.querySelectorAll('.live-note')].map((note) => note.textContent.trim()))).toEqual(new Set(['Live']));
  });

  it('sets the about text in the intro style and one body style', async () => {
    const html = await render(Home);
    const classes = [...html.querySelectorAll('#about p')].map((paragraph) => paragraph.className);
    expect(classes).toEqual(['lead', 'prose', 'prose']);
  });

  it('points the link preview at the social card', async () => {
    const html = await render(Home);
    const meta = (property) => html.querySelector(`meta[property="${property}"]`).getAttribute('content');
    expect(meta('og:image')).toBe('https://grahambartley.com/social-card.png');
    expect(meta('og:image:width')).toBe('1200');
    expect(meta('og:image:height')).toBe('630');
    expect(html.querySelector('meta[name="twitter:card"]').getAttribute('content')).toBe('summary_large_image');
  });

  it('sets the browser bar colour for light and dark from the palette', async () => {
    const html = await render(Home);
    const colors = [...html.querySelectorAll('meta[name="theme-color"]')].map((meta) => [
      meta.getAttribute('media'),
      meta.getAttribute('content'),
    ]);
    expect(colors).toEqual([
      ['(prefers-color-scheme: light)', palette.bg.light],
      ['(prefers-color-scheme: dark)', palette.bg.dark],
    ]);
  });
});
