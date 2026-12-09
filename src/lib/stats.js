export const LIVE_STATS_URL = 'https://raw.githubusercontent.com/grabartley/personal-website/live-stats/live-stats.json';

const formatters = {
  date: (value) => new Date(value).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }),
  plain: (value) => (typeof value === 'number' ? value.toLocaleString('en-US') : String(value)),
};

export function readStat(stats, path) {
  return path.split('.').reduce((node, key) => node?.[key], stats) ?? null;
}

export function statText(stats, path, format = 'plain') {
  const value = readStat(stats, path);
  return value === null ? null : formatters[format](value);
}

export function withAvailableStats(stats, items) {
  return items.filter((item) => readStat(stats, item.stat) !== null);
}
