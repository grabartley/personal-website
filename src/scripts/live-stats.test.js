import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseNumber } from '../lib/stats.js';
import { startLiveStats } from './live-stats.js';

const url = 'https://stats.test/live.json';
const text = (selector) => root.querySelector(selector).textContent;
const respond = (stats) => ({ ok: true, json: async () => stats });
const markHidden = (hidden) => Object.defineProperty(root, 'hidden', { configurable: true, value: hidden });
const setHidden = (hidden) => {
  markHidden(hidden);
  root.dispatchEvent(new Event('visibilitychange'));
};
const setReducedMotion = (reduce) => vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: reduce });

let root;
let fetchJson;

const start = async (stats) => {
  fetchJson = vi.fn().mockResolvedValue(respond(stats));
  startLiveStats(root, url, fetchJson);
  await vi.advanceTimersByTimeAsync(0);
};

beforeEach(() => {
  vi.useFakeTimers();
  setReducedMotion(false);
  root = document.implementation.createHTMLDocument();
  markHidden(false);
  root.body.innerHTML = `
    <span id="installs" data-stat="plugin.installs">1,000</span>
    <span id="version" data-stat="plugin.version">v1.0.0</span>
    <span id="downloads" data-stat="modrinth.downloads">667</span>
    <span id="other">untouched</span>
  `;
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('startLiveStats', () => {
  it('fetches the live stats on start', async () => {
    await start({ plugin: { installs: 2000 } });
    expect(fetchJson).toHaveBeenCalledWith(url);
  });

  it('counts a number up to the live value with an ease-out', async () => {
    await start({ plugin: { installs: 2000 } });
    await vi.advanceTimersByTimeAsync(400);
    const midway = parseNumber(text('#installs'));
    expect(midway).toBeGreaterThan(1500);
    expect(midway).toBeLessThan(2000);
    await vi.advanceTimersByTimeAsync(500);
    expect(text('#installs')).toBe('2,000');
  });

  it('counts a number down to the live value', async () => {
    await start({ plugin: { installs: 400 } });
    await vi.advanceTimersByTimeAsync(400);
    expect(parseNumber(text('#installs'))).toBeLessThan(1000);
    await vi.advanceTimersByTimeAsync(500);
    expect(text('#installs')).toBe('400');
  });

  it('sets numbers straight away when reduced motion is on', async () => {
    setReducedMotion(true);
    await start({ plugin: { installs: 2000 } });
    expect(text('#installs')).toBe('2,000');
  });

  it('swaps text values straight away', async () => {
    await start({ plugin: { version: 'v2.0.0' } });
    expect(text('#version')).toBe('v2.0.0');
  });

  it('leaves unchanged and missing stats alone', async () => {
    await start({ plugin: { installs: 1000 } });
    await vi.advanceTimersByTimeAsync(1000);
    expect(text('#installs')).toBe('1,000');
    expect(text('#downloads')).toBe('667');
    expect(text('#other')).toBe('untouched');
  });

  it('restarts a running count from where it is when a new value arrives', async () => {
    await start({ plugin: { installs: 2000 } });
    await vi.advanceTimersByTimeAsync(400);
    const midway = text('#installs');
    fetchJson.mockResolvedValue(respond({ plugin: { installs: 1000 } }));
    setHidden(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(text('#installs')).toBe(midway);
    await vi.advanceTimersByTimeAsync(900);
    expect(text('#installs')).toBe('1,000');
  });

  it('stops a running count when a new value is set straight away', async () => {
    await start({ plugin: { installs: 2000 } });
    await vi.advanceTimersByTimeAsync(400);
    setReducedMotion(true);
    fetchJson.mockResolvedValue(respond({ plugin: { installs: 1000 } }));
    setHidden(false);
    await vi.advanceTimersByTimeAsync(900);
    expect(text('#installs')).toBe('1,000');
  });

  it('fetches again every five minutes', async () => {
    await start({ plugin: { installs: 2000 } });
    fetchJson.mockResolvedValue(respond({ plugin: { installs: 3000 } }));
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000);
    expect(fetchJson).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1000);
    expect(text('#installs')).toBe('3,000');
  });

  it('stops fetching while the tab is hidden and fetches when it is shown', async () => {
    await start({ plugin: { installs: 2000 } });
    setHidden(true);
    await vi.advanceTimersByTimeAsync(20 * 60 * 1000);
    expect(fetchJson).toHaveBeenCalledTimes(1);
    setHidden(false);
    expect(fetchJson).toHaveBeenCalledTimes(2);
  });

  it('waits for the tab to be shown before the first fetch', async () => {
    markHidden(true);
    await start({ plugin: { installs: 2000 } });
    expect(fetchJson).not.toHaveBeenCalled();
    setHidden(false);
    expect(fetchJson).toHaveBeenCalledTimes(1);
  });

  it('keeps the built values when the response is not ok', async () => {
    fetchJson = vi.fn().mockResolvedValue({ ok: false });
    startLiveStats(root, url, fetchJson);
    await vi.advanceTimersByTimeAsync(1000);
    expect(text('#installs')).toBe('1,000');
  });

  it('keeps the built values when the request fails', async () => {
    fetchJson = vi.fn().mockRejectedValue(new Error('offline'));
    startLiveStats(root, url, fetchJson);
    await vi.advanceTimersByTimeAsync(1000);
    expect(text('#installs')).toBe('1,000');
  });
});
