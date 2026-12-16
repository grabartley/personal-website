import { beforeEach, describe, expect, it } from 'vitest';
import { THEME_KEY } from './theme.js';
import { themeBootScript } from './theme-boot.js';

const root = document.documentElement;

beforeEach(() => {
  localStorage.clear();
  delete root.dataset.theme;
});

describe('themeBootScript', () => {
  it('applies the saved theme when run as an inline script', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    new Function(themeBootScript)();
    expect(root.dataset.theme).toBe('dark');
  });
});
