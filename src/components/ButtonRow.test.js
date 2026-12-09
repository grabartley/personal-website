import { describe, expect, it } from 'vitest';
import ButtonRow from './ButtonRow.astro';
import { render } from '../test/render.js';

describe('ButtonRow', () => {
  it('renders a list with one button per link', async () => {
    const links = [
      { label: 'One', href: 'https://one.test/' },
      { label: 'Two', href: '/two' },
    ];
    const html = await render(ButtonRow, { props: { links } });
    expect([...html.querySelectorAll('ul.button-row > li > a.button')].map((link) => link.getAttribute('href'))).toEqual([
      'https://one.test/',
      '/two',
    ]);
  });
});
