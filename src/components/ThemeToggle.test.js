import { describe, expect, it } from 'vitest';
import ThemeToggle from './ThemeToggle.astro';
import { render } from '../test/render.js';

describe('ThemeToggle', () => {
  it('offers one label per theme with a hidden suffix for screen readers', async () => {
    const html = await render(ThemeToggle);
    const options = [...html.querySelectorAll('button.theme-toggle > [data-switch-to]')];
    expect(html.querySelector('button').getAttribute('type')).toBe('button');
    expect(options.map((option) => [option.dataset.switchTo, option.textContent])).toEqual([
      ['dark', 'Dark mode'],
      ['light', 'Light mode'],
    ]);
    expect(options.map((option) => option.querySelector('.visually-hidden').textContent)).toEqual([' mode', ' mode']);
  });
});
