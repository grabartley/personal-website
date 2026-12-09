import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import site from '../data/site.json';
import { GET } from '../pages/social-card.png.js';

describe('social card endpoint', () => {
  it('returns a PNG of the size the page metadata promises', async () => {
    const response = await GET();
    const image = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    expect(response.headers.get('Content-Type')).toBe('image/png');
    expect(image.format).toBe('png');
    expect([image.width, image.height]).toEqual([site.socialImage.width, site.socialImage.height]);
  });
});
