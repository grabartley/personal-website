import { statText } from '../lib/stats.js';

export function applyStats(root, stats) {
  for (const element of root.querySelectorAll('[data-stat]')) {
    const text = statText(stats, element.dataset.stat, element.dataset.statFormat);
    if (text !== null) element.textContent = text;
  }
}

export async function refreshStats(root, url, fetchJson = fetch) {
  try {
    const response = await fetchJson(url);
    if (response.ok) applyStats(root, await response.json());
  } catch {
    return;
  }
}
