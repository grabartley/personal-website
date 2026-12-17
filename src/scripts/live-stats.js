import { meterHtml, position, rolls } from '../lib/meter.js';
import { formatNumber, readStat } from '../lib/stats.js';

const REFRESH_MS = 5 * 60 * 1000;
const ROLL = { duration: 1000, easing: 'cubic-bezier(0.33, 1, 0.68, 1)', pseudoElement: '::before' };

function rollTo(element, to) {
  const from = Number(element.dataset.value);
  const text = formatNumber(to);
  element.dataset.value = to;
  if (element.textContent === text) return;
  element.innerHTML = meterHtml(text);
  if (Number.isNaN(from) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const digits = element.querySelectorAll('.digit');
  rolls(formatNumber(from), text, Math.sign(to - from)).forEach(([start, end], index) => {
    if (start !== end) digits[index].animate([{ transform: position(start) }, { transform: position(end) }], ROLL);
  });
}

function applyStats(doc, stats) {
  for (const element of doc.querySelectorAll('[data-stat]')) {
    const value = readStat(stats, element.dataset.stat);
    if (typeof value === 'number') rollTo(element, value);
    else if (value !== null && element.textContent !== String(value)) {
      element.textContent = String(value);
      delete element.dataset.value;
    }
  }
}

async function refreshStats(doc, url, fetchJson) {
  try {
    const response = await fetchJson(url);
    if (response.ok) applyStats(doc, await response.json());
  } catch {
    return;
  }
}

export function startLiveStats(doc, url, fetchJson = fetch) {
  let timer;
  const refresh = () => {
    clearTimeout(timer);
    if (doc.hidden) return;
    refreshStats(doc, url, fetchJson);
    timer = setTimeout(refresh, REFRESH_MS);
  };
  doc.addEventListener('visibilitychange', refresh);
  refresh();
}
