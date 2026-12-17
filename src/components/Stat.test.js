import { describe, expect, it } from 'vitest';
import fallbackStats from '../data/live-stats.json';
import Stat from './Stat.astro';
import { formatNumber } from '../lib/stats.js';
import { render } from '../test/render.js';

describe('Stat', () => {
  it('renders a saved number as a meter and marks it for live updates', async () => {
    const html = await render(Stat, { props: { path: 'github.contributionsLastYear' } });
    const stat = html.querySelector('[data-stat]');
    const value = fallbackStats.github.contributionsLastYear;
    expect(stat.dataset.stat).toBe('github.contributionsLastYear');
    expect(Number(stat.dataset.value)).toBe(value);
    expect(stat.textContent).toBe(formatNumber(value));
    expect(stat.querySelectorAll('.digit')).toHaveLength(formatNumber(value).replace(/\D/g, '').length);
  });

  it('renders saved text as it is', async () => {
    const html = await render(Stat, { props: { path: 'dogsUnleashed.latestVersion' } });
    const stat = html.querySelector('[data-stat]');
    expect(stat.textContent).toBe(fallbackStats.dogsUnleashed.latestVersion);
    expect(stat.dataset.value).toBeUndefined();
  });
});
