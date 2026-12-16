import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { THEME_KEY } from '../lib/theme.js';
import { followSystemTheme, initThemeToggle, nextTheme, saveTheme, syncThemeColor } from './theme.js';

const root = document.documentElement;
const blockStorage = () => vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
  throw new Error('blocked');
});

const themeColors = () => [...document.querySelectorAll('meta[name="theme-color"]')].map((meta) => meta.content);

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#fff"><meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000"><style>body { background: rgb(1, 2, 3); } [data-theme="dark"] body { background: rgb(4, 5, 6); }</style>';
  root.dataset.theme = 'light';
  document.body.innerHTML = '<button class="theme-toggle" type="button"></button>';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('nextTheme', () => {
  it('switches between dark and light', () => {
    expect(nextTheme('dark')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
  });
});

describe('saveTheme', () => {
  it('stores the theme', () => {
    saveTheme('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
  });

  it('does not throw when storage is blocked', () => {
    blockStorage();
    expect(() => saveTheme('dark')).not.toThrow();
  });
});

describe('syncThemeColor', () => {
  it('sets every theme colour to the page background', () => {
    syncThemeColor(document);
    expect(themeColors()).toEqual(['rgb(1, 2, 3)', 'rgb(1, 2, 3)']);
  });

  it('follows the theme when it changes', () => {
    syncThemeColor(document);
    root.dataset.theme = 'dark';
    syncThemeColor(document);
    expect(themeColors()).toEqual(['rgb(4, 5, 6)', 'rgb(4, 5, 6)']);
  });
});

describe('followSystemTheme', () => {
  const changeSystemTheme = (matches) => {
    const systemDark = new EventTarget();
    followSystemTheme(document, systemDark);
    systemDark.dispatchEvent(Object.assign(new Event('change'), { matches }));
  };

  it('follows the system while nothing is saved, without saving anything', () => {
    changeSystemTheme(true);
    expect(root.dataset.theme).toBe('dark');
    expect(themeColors()).toEqual(['rgb(4, 5, 6)', 'rgb(4, 5, 6)']);
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it('keeps the saved choice when the system changes', () => {
    saveTheme('light');
    changeSystemTheme(true);
    expect(root.dataset.theme).toBe('light');
  });
});

describe('initThemeToggle', () => {
  it('sets the theme colour on load and after each click', () => {
    const button = document.querySelector('.theme-toggle');
    initThemeToggle(document, button);
    expect(themeColors()).toEqual(['rgb(1, 2, 3)', 'rgb(1, 2, 3)']);

    button.click();
    expect(themeColors()).toEqual(['rgb(4, 5, 6)', 'rgb(4, 5, 6)']);
  });

  it('flips and saves the theme on each click', () => {
    const button = document.querySelector('.theme-toggle');
    initThemeToggle(document, button);

    button.click();
    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');

    button.click();
    expect(root.dataset.theme).toBe('light');
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
  });

  it('still flips the theme when storage is blocked', () => {
    blockStorage();
    const button = document.querySelector('.theme-toggle');
    initThemeToggle(document, button);
    button.click();
    expect(root.dataset.theme).toBe('dark');
  });

  it('does nothing without a button', () => {
    expect(() => initThemeToggle(document, null)).not.toThrow();
  });
});
