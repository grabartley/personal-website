import { describe, expect, it } from 'vitest';
import { toNavLinks } from './sections.js';

describe('toNavLinks', () => {
  it('builds an anchor link per section in the given order', () => {
    const sections = [
      { id: 'about', navLabel: 'About', heading: 'About Me' },
      { id: 'contact', navLabel: 'Contact', heading: 'Get In Touch' },
    ];
    expect(toNavLinks(sections)).toEqual([
      { href: '#about', label: 'About' },
      { href: '#contact', label: 'Contact' },
    ]);
  });

  it('returns no links for no sections', () => {
    expect(toNavLinks([])).toEqual([]);
  });
});
