import { applyTheme, DARK, LIGHT, THEME_KEY } from './theme.js';

const bootArguments = [THEME_KEY, LIGHT, DARK].map((value) => JSON.stringify(value)).join(', ');

export const themeBootScript = `(${applyTheme})(document.documentElement, matchMedia('(prefers-color-scheme: dark)').matches, ${bootArguments});`;
