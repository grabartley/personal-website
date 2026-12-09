import { describe, expect, it } from 'vitest';
import { colorsFor, paletteCss } from './palette.js';

const palette = {
  bg: { light: '#fff', dark: '#000' },
  ink: { light: '#111', dark: '#eee' },
};

describe('paletteCss', () => {
  it('writes one light and dark custom property per colour', () => {
    expect(paletteCss(palette)).toBe(':root{--bg:light-dark(#fff,#000);--ink:light-dark(#111,#eee)}');
  });
});

describe('colorsFor', () => {
  it('picks the shade of every colour for one scheme', () => {
    expect(colorsFor(palette, 'light')).toEqual({ bg: '#fff', ink: '#111' });
    expect(colorsFor(palette, 'dark')).toEqual({ bg: '#000', ink: '#eee' });
  });
});
