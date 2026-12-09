export const THEME_KEY = 'theme';

export function applyInitialTheme(root, storage, prefersDark, key) {
  root.dataset.theme = storage.getItem(key) ?? (prefersDark ? 'dark' : 'light');
}

export const themeBootScript = `(${applyInitialTheme})(document.documentElement, localStorage, matchMedia('(prefers-color-scheme: dark)').matches, ${JSON.stringify(THEME_KEY)});`;

export function nextTheme(current) {
  return current === 'dark' ? 'light' : 'dark';
}

export function initThemeToggle(root, storage, button) {
  button?.addEventListener('click', () => {
    const theme = nextTheme(root.dataset.theme);
    root.dataset.theme = theme;
    storage.setItem(THEME_KEY, theme);
  });
}
