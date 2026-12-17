import { formatNumber, parseNumber, readStat } from '../lib/stats.js';

const REFRESH_MS = 5 * 60 * 1000;
const COUNT_MS = 800;
const frames = new WeakMap();

const easeOut = (progress) => 1 - (1 - progress) ** 3;

function countTo(element, to) {
  cancelAnimationFrame(frames.get(element));
  const from = parseNumber(element.textContent);
  if (from === to) return;
  if (Number.isNaN(from) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    element.textContent = formatNumber(to);
    return;
  }
  let start;
  const step = (time) => {
    start ??= time;
    const progress = Math.min((time - start) / COUNT_MS, 1);
    element.textContent = formatNumber(from + (to - from) * easeOut(progress));
    if (progress < 1) frames.set(element, requestAnimationFrame(step));
  };
  frames.set(element, requestAnimationFrame(step));
}

function applyStats(root, stats) {
  for (const element of root.querySelectorAll('[data-stat]')) {
    const value = readStat(stats, element.dataset.stat);
    if (typeof value === 'number') countTo(element, value);
    else if (value !== null) element.textContent = String(value);
  }
}

async function refreshStats(root, url, fetchJson) {
  try {
    const response = await fetchJson(url);
    if (response.ok) applyStats(root, await response.json());
  } catch {
    return;
  }
}

export function startLiveStats(root, url, fetchJson = fetch) {
  let timer;
  const refresh = () => {
    clearTimeout(timer);
    if (root.hidden) return;
    refreshStats(root, url, fetchJson);
    timer = setTimeout(refresh, REFRESH_MS);
  };
  root.addEventListener('visibilitychange', refresh);
  refresh();
}
