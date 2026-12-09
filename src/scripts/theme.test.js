import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { THEME_KEY } from '../lib/theme.js';
import { initThemeToggle, nextTheme, saveTheme } from './theme.js';

const root = document.documentElement;
const blockStorage = () => vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
  throw new Error('blocked');
});

beforeEach(() => {
  localStorage.clear();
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

describe('initThemeToggle', () => {
  it('flips and saves the theme on each click', () => {
    const button = document.querySelector('.theme-toggle');
    initThemeToggle(root, button);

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
    initThemeToggle(root, button);
    button.click();
    expect(root.dataset.theme).toBe('dark');
  });

  it('does nothing without a button', () => {
    expect(() => initThemeToggle(root, null)).not.toThrow();
  });
});
