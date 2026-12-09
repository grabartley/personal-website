import { THEME_KEY } from '../lib/theme.js';

export function nextTheme(current) {
  return current === 'dark' ? 'light' : 'dark';
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    return;
  }
}

export function initThemeToggle(root, button) {
  button?.addEventListener('click', () => {
    const theme = nextTheme(root.dataset.theme);
    root.dataset.theme = theme;
    saveTheme(theme);
  });
}
