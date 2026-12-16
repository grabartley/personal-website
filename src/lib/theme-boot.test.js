import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DARK, LIGHT, THEME_KEY } from './theme.js';
import { applyInitialTheme, themeBootScript } from './theme-boot.js';

const root = document.documentElement;
const apply = (prefersDark) => applyInitialTheme(root, prefersDark, THEME_KEY, LIGHT, DARK);

beforeEach(() => {
  localStorage.clear();
  delete root.dataset.theme;
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('applyInitialTheme', () => {
  it('uses the saved theme over the system preference', () => {
    localStorage.setItem(THEME_KEY, 'light');
    apply(true);
    expect(root.dataset.theme).toBe('light');
  });

  it.each([
    [true, 'dark'],
    [false, 'light'],
  ])('follows the system preference (dark: %s) when nothing is saved', (prefersDark, theme) => {
    apply(prefersDark);
    expect(root.dataset.theme).toBe(theme);
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it('ignores the theme the old site saved on every visit', () => {
    localStorage.setItem('theme', 'light');
    apply(true);
    expect(root.dataset.theme).toBe('dark');
  });

  it('ignores a saved value that is not a theme', () => {
    localStorage.setItem(THEME_KEY, 'sepia');
    apply(true);
    expect(root.dataset.theme).toBe('dark');
  });

  it('follows the system preference when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    apply(false);
    expect(root.dataset.theme).toBe('light');
  });
});

describe('themeBootScript', () => {
  it('applies the saved theme when run as an inline script', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    new Function(themeBootScript)();
    expect(root.dataset.theme).toBe('dark');
  });
});
