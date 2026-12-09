import { describe, expect, it } from 'vitest';
import fallbackStats from '../data/live-stats.json';
import numbers from '../data/numbers.json';
import projects from '../data/projects.json';
import site from '../data/site.json';
import { readStat, statText, withAvailableStats } from './stats.js';

const stats = {
  generatedAt: '2026-10-06T23:59:00.000Z',
  plugin: { installs: 14103, version: 'v1.0.0', missing: null, zero: 0 },
};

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

describe('statText', () => {
  it('groups thousands in numbers', () => {
    expect(statText(stats, 'plugin.installs')).toBe('14,103');
  });

  it('leaves strings as they are', () => {
    expect(statText(stats, 'plugin.version')).toBe('v1.0.0');
  });

  it('formats dates in UTC', () => {
    expect(statText(stats, 'generatedAt', 'date')).toBe('October 6, 2026');
  });

  it('returns null for a missing value', () => {
    expect(statText(stats, 'plugin.missing')).toBeNull();
  });

  it('formats zero', () => {
    expect(statText(stats, 'plugin.zero')).toBe('0');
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
    ...statSegments(numbers.caption),
    ...projects.projects.flatMap((project) => [
      ...project.stats,
      ...project.highlights.flatMap(statSegments),
    ]),
  ];

  it.each(referenced)('has a fallback value for $stat', ({ stat, format }) => {
    expect(statText(fallbackStats, stat, format)).toEqual(expect.any(String));
  });

  it('reads live stats over https', () => {
    expect(new URL(site.liveStatsUrl).protocol).toBe('https:');
  });
});
