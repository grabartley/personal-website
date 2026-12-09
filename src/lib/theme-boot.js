import { THEME_KEY, THEMES } from './theme.js';

export function applyInitialTheme(root, prefersDark, key, themes) {
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {
    saved = null;
  }
  root.dataset.theme = themes.includes(saved) ? saved : themes[Number(prefersDark)];
}

export const themeBootScript = `(${applyInitialTheme})(document.documentElement, matchMedia('(prefers-color-scheme: dark)').matches, ${JSON.stringify(THEME_KEY)}, ${JSON.stringify(THEMES)});`;
