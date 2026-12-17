import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { meterHtml, position } from '../lib/meter.js';
import { startLiveStats } from './live-stats.js';

const url = 'https://stats.test/live.json';
const respond = (stats) => ({ ok: true, json: async () => stats });
const stat = (path) => doc.querySelector(`[data-stat="${path}"]`);
const shown = (path) => stat(path).textContent;
const markHidden = (hidden) => Object.defineProperty(doc, 'hidden', { configurable: true, value: hidden });
const setHidden = (hidden) => {
  markHidden(hidden);
  doc.dispatchEvent(new Event('visibilitychange'));
};
const rolled = () => animate.mock.calls.map(([[{ transform: from }, { transform: to }]]) => [from, to]);

let doc;
let fetchJson;
let animate;
let reducedMotion;

const start = async (stats) => {
  fetchJson = vi.fn().mockResolvedValue(respond(stats));
  startLiveStats(doc, url, fetchJson);
  await vi.advanceTimersByTimeAsync(0);
};

beforeEach(() => {
  vi.useFakeTimers();
  reducedMotion = false;
  vi.spyOn(window, 'matchMedia').mockImplementation(() => ({ matches: reducedMotion }));
  animate = vi.fn();
  doc = document.implementation.createHTMLDocument();
  vi.spyOn(Element.prototype, 'animate').mockImplementation(animate);
  markHidden(false);
  doc.body.innerHTML = `
    <span data-stat="plugin.installs" data-value="196">${meterHtml('196')}</span>
    <span data-stat="plugin.version">v1.0.0</span>
    <span data-stat="plugin.downloads">soon</span>
    <span data-stat="modrinth.downloads" data-value="667">${meterHtml('667')}</span>
  `;
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('startLiveStats', () => {
  it('fetches the live stats on start', async () => {
    await start({});
    expect(fetchJson).toHaveBeenCalledWith(url);
  });

  it('shows a new number and rolls each wheel forward when it goes up', async () => {
    await start({ plugin: { installs: 205 } });
    expect(shown('plugin.installs')).toBe('205');
    expect(stat('plugin.installs').dataset.value).toBe('205');
    expect(rolled()).toEqual([
      [position(21), position(22)],
      [position(9), position(20)],
      [position(6), position(25)],
    ]);
    expect(animate.mock.calls[0][1]).toEqual({ duration: 1000, easing: expect.any(String), pseudoElement: '::before' });
  });

  it('rolls wheels backward when the number goes down', async () => {
    await start({ plugin: { installs: 195 } });
    expect(rolled()).toEqual([[position(26), position(25)]]);
  });

  it('formats big numbers in the meter', async () => {
    await start({ plugin: { installs: 14204 } });
    expect(shown('plugin.installs')).toBe('14.2K');
  });

  it('sets numbers without rolling when reduced motion is on', async () => {
    reducedMotion = true;
    await start({ plugin: { installs: 205 } });
    expect(shown('plugin.installs')).toBe('205');
    expect(animate).not.toHaveBeenCalled();
  });

  it('sets a number without rolling when the stat showed text before', async () => {
    await start({ plugin: { downloads: 1500 } });
    expect(shown('plugin.downloads')).toBe('1.5K');
    expect(animate).not.toHaveBeenCalled();
  });

  it('keeps the meter when the shown text stays the same', async () => {
    const wheel = stat('plugin.installs').firstChild;
    await start({ plugin: { installs: 196.001 } });
    expect(stat('plugin.installs').firstChild).toBe(wheel);
    expect(stat('plugin.installs').dataset.value).toBe('196.001');
  });

  it('shows a number again after the stat was text in between', async () => {
    await start({ plugin: { installs: 'soon' } });
    expect(shown('plugin.installs')).toBe('soon');
    expect(stat('plugin.installs').dataset.value).toBeUndefined();
    fetchJson.mockResolvedValue(respond({ plugin: { installs: 196 } }));
    setHidden(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(shown('plugin.installs')).toBe('196');
  });

  it('swaps text values straight away', async () => {
    await start({ plugin: { version: 'v2.0.0' } });
    expect(stat('plugin.version').textContent).toBe('v2.0.0');
  });

  it('leaves unchanged and missing stats untouched', async () => {
    const installs = stat('plugin.installs').firstChild;
    const version = stat('plugin.version').firstChild;
    await start({ plugin: { installs: 196, version: 'v1.0.0' } });
    expect(stat('plugin.installs').firstChild).toBe(installs);
    expect(stat('plugin.version').firstChild).toBe(version);
    expect(shown('modrinth.downloads')).toBe('667');
    expect(animate).not.toHaveBeenCalled();
  });

  it('fetches again every five minutes', async () => {
    await start({ plugin: { installs: 205 } });
    fetchJson.mockResolvedValue(respond({ plugin: { installs: 300 } }));
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000);
    expect(fetchJson).toHaveBeenCalledTimes(2);
    expect(shown('plugin.installs')).toBe('300');
  });

  it('stops fetching while the tab is hidden and fetches when it is shown', async () => {
    await start({});
    setHidden(true);
    await vi.advanceTimersByTimeAsync(20 * 60 * 1000);
    expect(fetchJson).toHaveBeenCalledTimes(1);
    setHidden(false);
    expect(fetchJson).toHaveBeenCalledTimes(2);
  });

  it('waits for the tab to be shown before the first fetch', async () => {
    markHidden(true);
    await start({});
    expect(fetchJson).not.toHaveBeenCalled();
    setHidden(false);
    expect(fetchJson).toHaveBeenCalledTimes(1);
  });

  it('keeps the built values when the response is not ok', async () => {
    startLiveStats(doc, url, vi.fn().mockResolvedValue({ ok: false }));
    await vi.advanceTimersByTimeAsync(0);
    expect(shown('plugin.installs')).toBe('196');
  });

  it('keeps the built values when the request fails', async () => {
    startLiveStats(doc, url, vi.fn().mockRejectedValue(new Error('offline')));
    await vi.advanceTimersByTimeAsync(0);
    expect(shown('plugin.installs')).toBe('196');
  });
});
