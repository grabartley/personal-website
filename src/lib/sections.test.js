import { describe, expect, it } from 'vitest';
import { navLinks, sections, toNavLinks } from './sections.js';

describe('toNavLinks', () => {
  it('builds an anchor link per section', () => {
    expect(toNavLinks([{ id: 'about', navLabel: 'About', heading: 'About Me' }])).toEqual([
      { href: '#about', label: 'About' },
    ]);
  });
});

describe('sections', () => {
  it('lists the sections in page order', () => {
    expect(sections.map((section) => section.id)).toEqual([
      'about',
      'press',
      'experience',
      'honours',
      'projects',
      'numbers',
      'contact',
    ]);
  });

  it('gives every section a unique id, a nav label and a heading', () => {
    expect(new Set(sections.map((section) => section.id)).size).toBe(sections.length);
    for (const section of sections) {
      expect(section.navLabel).toEqual(expect.any(String));
      expect(section.heading).toEqual(expect.any(String));
    }
  });

  it('exposes a nav link per section', () => {
    expect(navLinks).toHaveLength(sections.length);
    expect(navLinks[0]).toEqual({ href: '#about', label: 'About' });
  });
});
