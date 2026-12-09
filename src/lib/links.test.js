import { describe, expect, it } from 'vitest';
import { externalLink, isExternal, linkAttributes } from './links.js';

describe('isExternal', () => {
  it.each(['https://example.com', 'http://example.com'])('treats %s as external', (href) => {
    expect(isExternal(href)).toBe(true);
  });

  it.each(['/', '#about', '/404.html'])('treats %s as internal', (href) => {
    expect(isExternal(href)).toBe(false);
  });
});

describe('linkAttributes', () => {
  it('opens external links in a new tab without a referrer', () => {
    expect(linkAttributes('https://example.com')).toEqual({ href: 'https://example.com', ...externalLink });
    expect(externalLink).toEqual({ target: '_blank', rel: 'noreferrer nofollow' });
  });

  it('keeps internal links in the same tab', () => {
    expect(linkAttributes('#about')).toEqual({ href: '#about' });
  });
});
