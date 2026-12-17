import { describe, expect, it } from 'vitest';
import fallbackStats from '../data/live-stats.json';
import numbers from '../data/numbers.json';
import projects from '../data/projects.json';
import site from '../data/site.json';
import { formatNumber, parseNumber, readStat, statText, withAvailableStats } from './stats.js';

const stats = {
  plugin: { installs: 14103, version: 'v1.0.0', missing: null, zero: 0 },
};

describe('formatNumber', () => {
  it('groups thousands', () => {
    expect(formatNumber(14103)).toBe('14,103');
  });

  it('rounds to a whole number', () => {
    expect(formatNumber(1499.6)).toBe('1,500');
  });
});

describe('parseNumber', () => {
  it('reads a formatted number back', () => {
    expect(parseNumber(formatNumber(1234567))).toBe(1234567);
  });

  it('gives NaN for text that is not a number', () => {
    expect(parseNumber('v1.0.0')).toBeNaN();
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

describe('statText', () => {
  it('groups thousands in numbers', () => {
    expect(statText(stats, 'plugin.installs')).toBe('14,103');
  });

  it('leaves strings as they are', () => {
    expect(statText(stats, 'plugin.version')).toBe('v1.0.0');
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
    ...projects.projects.flatMap((project) => [
      ...project.stats,
      ...project.highlights.flatMap((highlight) => statSegments(highlight.text)),
    ]),
  ];

  it.each(referenced)('has a fallback value for $stat', ({ stat }) => {
    expect(statText(fallbackStats, stat)).toEqual(expect.any(String));
  });

  it('reads live stats over https', () => {
    expect(new URL(site.liveStatsUrl).protocol).toBe('https:');
  });
});
