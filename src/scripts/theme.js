import { DARK, LIGHT, THEME_KEY } from '../lib/theme.js';
import { applyInitialTheme } from '../lib/theme-boot.js';

export function nextTheme(current) {
  return current === DARK ? LIGHT : DARK;
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    return;
  }
}

export function syncThemeColor(doc) {
  const color = doc.defaultView.getComputedStyle(doc.body).backgroundColor;
  doc.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.content = color;
  });
}

export function followSystemTheme(doc, systemDark) {
  systemDark.addEventListener('change', ({ matches }) => {
    applyInitialTheme(doc.documentElement, matches, THEME_KEY, LIGHT, DARK);
    syncThemeColor(doc);
  });
}

export function initThemeToggle(doc, button) {
  const root = doc.documentElement;
  syncThemeColor(doc);
  button?.addEventListener('click', () => {
    const theme = nextTheme(root.dataset.theme);
    root.dataset.theme = theme;
    saveTheme(theme);
    syncThemeColor(doc);
  });
}
