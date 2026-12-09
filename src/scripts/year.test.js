import { describe, expect, it } from 'vitest';
import { applyCurrentYear } from './year.js';

describe('applyCurrentYear', () => {
  it('writes the current year into every marked element', () => {
    document.body.innerHTML = '<span data-current-year>2026</span><span data-current-year></span><span>keep</span>';
    applyCurrentYear(document, new Date(2031, 0, 1));
    expect([...document.querySelectorAll('span')].map((span) => span.textContent)).toEqual(['2031', '2031', 'keep']);
  });
});
