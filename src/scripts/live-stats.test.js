import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LIVE_STATS_URL } from '../lib/stats.js';
import { applyStats, refreshStats } from './live-stats.js';

const stats = { generatedAt: '2026-11-02T10:00:00.000Z', plugin: { installs: 2500 } };
const text = (selector) => document.querySelector(selector).textContent;

beforeEach(() => {
  document.body.innerHTML = `
    <span id="installs" data-stat="plugin.installs">206</span>
    <span id="updated" data-stat="generatedAt" data-stat-format="date">October 6, 2026</span>
    <span id="downloads" data-stat="modrinth.downloads">667</span>
    <span id="other">untouched</span>
  `;
});

describe('applyStats', () => {
  it('writes each formatted value into its element', () => {
    applyStats(document, stats);
    expect(text('#installs')).toBe('2,500');
    expect(text('#updated')).toBe('November 2, 2026');
  });

  it('keeps the built value when a stat is missing', () => {
    applyStats(document, stats);
    expect(text('#downloads')).toBe('667');
    expect(text('#other')).toBe('untouched');
  });
});

describe('refreshStats', () => {
  it('fetches the live stats and applies them', async () => {
    const fetchJson = vi.fn().mockResolvedValue({ ok: true, json: async () => stats });
    await refreshStats(document, fetchJson);
    expect(fetchJson).toHaveBeenCalledWith(LIVE_STATS_URL);
    expect(text('#installs')).toBe('2,500');
  });

  it('keeps the built values when the response is not ok', async () => {
    await refreshStats(document, vi.fn().mockResolvedValue({ ok: false }));
    expect(text('#installs')).toBe('206');
  });

  it('keeps the built values when the request fails', async () => {
    await refreshStats(document, vi.fn().mockRejectedValue(new Error('offline')));
    expect(text('#installs')).toBe('206');
  });
});
