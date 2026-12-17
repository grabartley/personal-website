import { describe, expect, it } from 'vitest';
import { dogsUnleashedStats } from './dogs-unleashed-stats.mjs';

const source = {
  modrinthProjects: [
    { slug: 'other-mod', downloads: 5 },
    { slug: 'dogs-unleashed', downloads: 1200 },
  ],
  rigProfiles: [{ name: 'husky.json' }, { name: 'goldenretriever.json' }, { name: 'README.md' }],
  translations: {
    'coat.dogs-unleashed.husky.agouti': 'Agouti',
    'coat.dogs-unleashed.husky.white': 'White',
    'gene.dogs-unleashed.coat': 'Coat',
  },
  latestVersion: 'v1.0.0',
};

describe('dogsUnleashedStats', () => {
  it('reads its own downloads, breeds and release, and counts a breed with no named coats as one coat', () => {
    expect(dogsUnleashedStats(source)).toEqual({
      downloads: 1200,
      latestVersion: 'v1.0.0',
      breeds: 2,
      coats: 3,
    });
  });

  it('fails when the mod is missing from Modrinth', () => {
    expect(() => dogsUnleashedStats({ ...source, modrinthProjects: [] })).toThrow('downloads');
  });

  it('fails when there are no breeds', () => {
    expect(() => dogsUnleashedStats({ ...source, rigProfiles: [] })).toThrow('breeds');
  });

  it('fails when no coats are found or a coat belongs to an unknown breed', () => {
    expect(() => dogsUnleashedStats({ ...source, translations: {} })).toThrow('coats');
    const translations = { 'coat.dogs-unleashed.poodle.white': 'White' };
    expect(() => dogsUnleashedStats({ ...source, translations })).toThrow('coats');
  });
});
