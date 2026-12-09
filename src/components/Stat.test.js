import { describe, expect, it } from 'vitest';
import fallbackStats from '../data/live-stats.json';
import Stat from './Stat.astro';
import { render } from '../test/render.js';

describe('Stat', () => {
  it('renders the saved number and marks it for live updates', async () => {
    const html = await render(Stat, { props: { path: 'github.yearsOnGitHub' } });
    const stat = html.querySelector('span');
    expect(stat.dataset.stat).toBe('github.yearsOnGitHub');
    expect(stat.hasAttribute('data-stat-format')).toBe(false);
    expect(stat.textContent).toBe(String(fallbackStats.github.yearsOnGitHub));
  });

  it('carries the format for dates', async () => {
    const html = await render(Stat, { props: { path: 'generatedAt', format: 'date' } });
    const stat = html.querySelector('span');
    expect(stat.dataset.statFormat).toBe('date');
    expect(stat.textContent).toMatch(/^\w+ \d+, \d{4}$/);
  });
});
