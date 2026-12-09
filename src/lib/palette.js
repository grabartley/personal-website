export function paletteCss(palette) {
  const declarations = Object.entries(palette).map(([name, { light, dark }]) => `--${name}:light-dark(${light},${dark})`);
  return `:root{${declarations.join(';')}}`;
}

export function colorsFor(palette, scheme) {
  return Object.fromEntries(Object.entries(palette).map(([name, shades]) => [name, shades[scheme]]));
}
