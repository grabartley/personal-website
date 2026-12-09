import { DARK, LIGHT, THEME_KEY } from './theme.js';

export function applyInitialTheme(root, prefersDark, key, light, dark) {
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {
    saved = null;
  }
  const preferred = prefersDark ? dark : light;
  root.dataset.theme = saved === light || saved === dark ? saved : preferred;
}

const bootArguments = [THEME_KEY, LIGHT, DARK].map((value) => JSON.stringify(value)).join(', ');

export const themeBootScript = `(${applyInitialTheme})(document.documentElement, matchMedia('(prefers-color-scheme: dark)').matches, ${bootArguments});`;
