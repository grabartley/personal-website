import { describe, expect, it } from 'vitest';
import Projects from './Projects.astro';
import data from '../data/projects.json';
import { render } from '../test/render.js';

const articles = async () => [...(await render(Projects)).querySelectorAll('article')];

describe('Projects', () => {
  it('renders each project with its banner, tagline and links', async () => {
    const rendered = await articles();
    expect(rendered.map((article) => article.querySelector('h3').textContent)).toEqual(
      data.projects.map((project) => project.title),
    );
    for (const [index, project] of data.projects.entries()) {
      expect(rendered[index].querySelector('img').getAttribute('alt')).toBe(project.bannerAlt);
      expect(rendered[index].querySelector('.tagline').textContent).toBe(project.tagline);
      const hrefs = [...rendered[index].querySelectorAll('.button-row a')].map((link) => link.getAttribute('href'));
      expect(hrefs).toEqual(project.links.map((link) => link.href));
    }
  });

  it('credits the artist only on the project that has one', async () => {
    const credits = (await articles()).map((article) => article.querySelector('.credit'));
    expect(credits.filter(Boolean)).toHaveLength(data.projects.filter((project) => project.credit).length);
    const credit = credits[data.projects.findIndex((project) => project.title === 'Dogs Unleashed')];
    expect(credit.textContent).toContain('All artwork, modelling and animation by Vitória Vedana');
  });

  it('puts each highlight image under its own text, with alt text', async () => {
    const rendered = await articles();
    for (const [index, project] of data.projects.entries()) {
      const alts = [...rendered[index].querySelectorAll('li.entry')].map(
        (item) => item.querySelector('.description + img')?.getAttribute('alt'),
      );
      expect(alts).toEqual(project.highlights.map((highlight) => highlight.imageAlt));
    }
  });
});
