import { describe, expect, it } from 'vitest';
import { buildPersonSchema } from './seo.js';

const site = { name: 'Sam', url: 'https://sam.test' };
const links = [{ label: 'GitHub', href: 'https://github.com/sam' }];

describe('buildPersonSchema', () => {
  it('describes the person with their current role', () => {
    expect(buildPersonSchema(site, { title: 'Engineer', organization: 'Acme' }, links)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Sam',
      url: 'https://sam.test',
      sameAs: ['https://github.com/sam'],
      jobTitle: 'Engineer',
      worksFor: { '@type': 'Organization', name: 'Acme' },
    });
  });

  it('leaves out the job when there is no current role', () => {
    const schema = buildPersonSchema(site, null, links);
    expect(schema).not.toHaveProperty('jobTitle');
    expect(schema).not.toHaveProperty('worksFor');
  });
});
