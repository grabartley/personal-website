const numberFormat = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });

export const formatNumber = (value) => numberFormat.format(value);

export function readStat(stats, path) {
  return path.split('.').reduce((node, key) => node?.[key], stats) ?? null;
}

export function withAvailableStats(stats, items) {
  return items.filter((item) => readStat(stats, item.stat) !== null);
}
