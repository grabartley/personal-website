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

  it('shows one live note on each project with stats and one under the numbers', async () => {
    const html = await render(Home);
    const projects = [...html.querySelectorAll('#projects article')];
    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) {
      const notes = project.querySelectorAll('.live-note');
      expect(notes).toHaveLength(1);
      expect(notes[0].textContent.trim()).toBe('Live');
    }
    expect(html.querySelectorAll('#numbers .live-note')).toHaveLength(1);
  });

  it('sets the about text in the intro style and one body style', async () => {
    const html = await render(Home);
    const classes = [...html.querySelectorAll('#about p')].map((paragraph) => paragraph.className);
    expect(classes).toEqual(['lead', 'prose', 'prose']);
  });
});
