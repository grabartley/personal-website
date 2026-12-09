import { describe, expect, it } from 'vitest';
import Section from './Section.astro';
import { render } from '../test/render.js';

describe('Section', () => {
  it('labels the section with its heading and renders its content', async () => {
    const html = await render(Section, {
      props: { id: 'about', heading: 'About Me' },
      slots: { default: '<p>Hello</p>' },
    });
    const section = html.querySelector('section#about.section');
    const heading = html.querySelector(`#${section.getAttribute('aria-labelledby')}`);
    expect(heading.tagName).toBe('H2');
    expect(heading.textContent).toBe('About Me');
    expect(section.querySelector('div > p').textContent).toBe('Hello');
  });
});
