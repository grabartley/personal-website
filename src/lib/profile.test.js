import { describe, expect, it } from 'vitest';
import { profile } from './profile.js';

describe('profile', () => {
  it('is built from the site name and experience data', () => {
    expect(profile.headline).toBe('Staff Software Engineer @ Toast');
    expect(profile.metaDescription).toMatch(/^Graham Bartley - /);
  });
});
