export const THEME_KEY = 'theme-choice';
export const LIGHT = 'light';
export const DARK = 'dark';

export function applyTheme(root, prefersDark, key, light, dark) {
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {
    saved = null;
  }
  const preferred = prefersDark ? dark : light;
  root.dataset.theme = saved === light || saved === dark ? saved : preferred;
}
