import { describe, expect, it } from 'vitest';
import Entry from './Entry.astro';
import { render } from '../test/render.js';

const text = (html, selector) => html.querySelector(selector)?.textContent;

describe('Entry', () => {
  it('renders every field it is given', async () => {
    const html = await render(Entry, {
      props: { label: '2024', title: 'Award', organization: 'Acme', description: 'For good work' },
    });
    expect(text(html, '.label')).toBe('2024');
    expect(text(html, 'h3')).toBe('Award');
    expect(text(html, '.organization')).toBe('Acme');
    expect(text(html, '.description')).toBe('For good work');
  });

  it('leaves out the fields it is not given', async () => {
    const html = await render(Entry, { props: { label: '2024', title: 'Role', organization: 'Acme' } });
    expect(html.querySelectorAll('li.entry > *')).toHaveLength(3);
    expect(html.querySelector('.description')).toBeNull();
  });

  it('renders slotted content as the description', async () => {
    const html = await render(Entry, { slots: { default: 'A highlight' } });
    expect(html.querySelectorAll('li.entry > *')).toHaveLength(1);
    expect(text(html, '.description')).toBe('A highlight');
  });

  it('renders slotted media after the description', async () => {
    const html = await render(Entry, { slots: { default: 'A highlight', media: '<img alt="A dog">' } });
    expect(html.querySelector('.description + img').getAttribute('alt')).toBe('A dog');
  });
});
