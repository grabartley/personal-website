import { describe, expect, it } from 'vitest';
import ProjectImage from './ProjectImage.astro';
import { render } from '../test/render.js';

describe('ProjectImage', () => {
  it('renders the named image with its size and alt text, loaded lazily', async () => {
    const html = await render(ProjectImage, {
      props: { file: 'dogs-unleashed-banner.webp', alt: 'Six dogs' },
    });
    const image = html.querySelector('img');
    expect(image.getAttribute('src')).toContain('dogs-unleashed-banner');
    expect(image.getAttribute('width')).toBe('2172');
    expect(image.getAttribute('height')).toBe('724');
    expect(image.getAttribute('alt')).toBe('Six dogs');
    expect(image.getAttribute('loading')).toBe('lazy');
  });

  it('fails when the image does not exist', async () => {
    await expect(render(ProjectImage, { props: { file: 'missing.webp', alt: '' } })).rejects.toThrow('missing.webp');
  });
});
