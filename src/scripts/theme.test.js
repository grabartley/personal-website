import { beforeEach, describe, expect, it } from 'vitest';
import { applyInitialTheme, initThemeToggle, nextTheme, THEME_KEY, themeBootScript } from './theme.js';

const root = document.documentElement;

beforeEach(() => {
  localStorage.clear();
  delete root.dataset.theme;
  document.body.innerHTML = '<button class="theme-toggle" type="button"></button>';
});

describe('applyInitialTheme', () => {
  it('uses the saved theme over the system preference', () => {
    localStorage.setItem(THEME_KEY, 'light');
    applyInitialTheme(root, localStorage, true, THEME_KEY);
    expect(root.dataset.theme).toBe('light');
  });

  it.each([
    [true, 'dark'],
    [false, 'light'],
  ])('follows the system preference (dark: %s) when nothing is saved', (prefersDark, theme) => {
    applyInitialTheme(root, localStorage, prefersDark, THEME_KEY);
    expect(root.dataset.theme).toBe(theme);
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });
});

describe('themeBootScript', () => {
  it('applies the saved theme when run as an inline script', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    new Function(themeBootScript)();
    expect(root.dataset.theme).toBe('dark');
  });
});

describe('nextTheme', () => {
  it('switches between dark and light', () => {
    expect(nextTheme('dark')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
  });
});

describe('initThemeToggle', () => {
  it('flips and saves the theme on each click', () => {
    const button = document.querySelector('.theme-toggle');
    root.dataset.theme = 'light';
    initThemeToggle(root, localStorage, button);

    button.click();
    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');

    button.click();
    expect(root.dataset.theme).toBe('light');
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
  });

  it('does nothing without a button', () => {
    expect(() => initThemeToggle(root, localStorage, null)).not.toThrow();
  });
});
