import { DARK, LIGHT, THEME_KEY } from '../lib/theme.js';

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
  let meta = doc.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = doc.createElement('meta');
    meta.name = 'theme-color';
    doc.head.append(meta);
  }
  meta.content = doc.defaultView.getComputedStyle(doc.body).backgroundColor;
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
