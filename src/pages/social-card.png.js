import { readFile } from 'node:fs/promises';
import satori from 'satori';
import sharp from 'sharp';
import site from '../data/site.json';
import palette from '../data/palette.json';
import { colorsFor } from '../lib/palette.js';
import { LIGHT } from '../lib/theme.js';
import { socialCardMarkup } from '../lib/social-card.js';

const FONT_PATH = 'src/assets/fonts/fraunces-display-bold.woff';
const PORTRAIT_PATH = 'src/assets/me.png';

export async function GET() {
  const { width, height } = site.socialImage;
  const [font, photo] = await Promise.all([readFile(FONT_PATH), readFile(PORTRAIT_PATH)]);
  const size = await sharp(photo).metadata();
  const portrait = {
    src: `data:image/png;base64,${photo.toString('base64')}`,
    width: size.width,
    height: size.height,
  };
  const svg = await satori(socialCardMarkup({ name: site.name, portrait, colors: colorsFor(palette, LIGHT) }), {
    width,
    height,
    fonts: [{ name: 'Fraunces', data: font, weight: 700, style: 'normal' }],
  });

  return new Response(await sharp(Buffer.from(svg)).png().toBuffer(), {
    headers: { 'Content-Type': 'image/png' },
  });
}
