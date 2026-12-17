const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export const formatNumber = (value) => numberFormat.format(value);

export const parseNumber = (text) => Number(text.replaceAll(',', ''));

export function readStat(stats, path) {
  return path.split('.').reduce((node, key) => node?.[key], stats) ?? null;
}

export function statText(stats, path) {
  const value = readStat(stats, path);
  if (value === null) return null;
  return typeof value === 'number' ? formatNumber(value) : String(value);
}

export function withAvailableStats(stats, items) {
  return items.filter((item) => readStat(stats, item.stat) !== null);
}
