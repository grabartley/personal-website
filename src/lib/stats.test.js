import { describe, expect, it } from 'vitest';
import fallbackStats from '../data/live-stats.json';
import numbers from '../data/numbers.json';
import projects from '../data/projects.json';
import site from '../data/site.json';
import { formatNumber, readStat, withAvailableStats } from './stats.js';

const stats = {
  plugin: { installs: 14103, version: 'v1.0.0', missing: null, zero: 0 },
};

describe('formatNumber', () => {
  it.each([
    [196, '196'],
    [1439, '1.44K'],
    [14204, '14.2K'],
    [1234567, '1.23M'],
    [3.14159, '3.14'],
    [0, '0'],
  ])('formats %d as %s', (value, text) => {
    expect(formatNumber(value)).toBe(text);
  });

  it('never needs more than seven characters below a quadrillion', () => {
    for (let power = 0; power < 15; power++) {
      for (const value of [10 ** power - 0.001, 10 ** power * 1.23456, 10 ** power * 9.99949]) {
        expect(formatNumber(value).length).toBeLessThanOrEqual(7);
      }
    }
  });
});

describe('readStat', () => {
  it('reads a nested value by dotted path', () => {
    expect(readStat(stats, 'plugin.installs')).toBe(14103);
  });

  it('returns null for a missing branch', () => {
    expect(readStat(stats, 'modrinth.downloads')).toBeNull();
  });

  it('returns null for a null value', () => {
    expect(readStat(stats, 'plugin.missing')).toBeNull();
  });

  it('returns null when there are no stats', () => {
    expect(readStat(null, 'plugin.installs')).toBeNull();
  });

  it('keeps zero as a real value', () => {
    expect(readStat(stats, 'plugin.zero')).toBe(0);
  });
});

describe('withAvailableStats', () => {
  it('drops items whose stat is missing', () => {
    const items = [{ stat: 'plugin.installs' }, { stat: 'plugin.missing' }, { stat: 'nope' }];
    expect(withAvailableStats(stats, items)).toEqual([{ stat: 'plugin.installs' }]);
  });
});

describe('site data', () => {
  const statSegments = (segments) => segments.filter((segment) => segment.stat);
  const referenced = [
    ...numbers.stats,
    ...projects.projects.flatMap((project) => [
      ...project.stats,
      ...project.highlights.flatMap((highlight) => statSegments(highlight.text)),
    ]),
  ];

  it.each(referenced)('has a fallback value for $stat', ({ stat }) => {
    expect(readStat(fallbackStats, stat)).not.toBeNull();
  });

  it('reads live stats over https', () => {
    expect(new URL(site.liveStatsUrl).protocol).toBe('https:');
  });
});
