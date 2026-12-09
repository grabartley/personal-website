import { describe, expect, it } from 'vitest';
import experience from '../data/experience.json';
import {
  buildAboutIntro,
  buildHeadline,
  buildMetaDescription,
  buildProfile,
  buildTimeline,
  findCurrentRole,
  findMostRecentRole,
  formatPeriod,
} from './employment.js';

const currentJob = {
  type: 'work',
  start: 'Jan 2025',
  title: 'Engineer',
  organization: 'Acme',
  organizationUrl: 'https://acme.test/',
  aboutBlurb: { employed: ', building things.', past: ', where I built things.' },
};
const pastJob = { type: 'work', start: 'Jan 2020', end: 'Dec 2024', title: 'Developer', organization: 'Globex' };
const degree = { type: 'education', start: '2016', end: '2020', title: 'B.Sc.', organization: 'DCU' };

describe('formatPeriod', () => {
  it('joins start and end', () => {
    expect(formatPeriod(pastJob)).toBe('Jan 2020 - Dec 2024');
  });

  it('uses Present when there is no end', () => {
    expect(formatPeriod(currentJob)).toBe('Jan 2025 - Present');
  });
});

describe('findCurrentRole', () => {
  it('returns the first work entry without an end', () => {
    expect(findCurrentRole([degree, currentJob, pastJob])).toBe(currentJob);
  });

  it('ignores education entries without an end', () => {
    expect(findCurrentRole([{ ...degree, end: undefined }, pastJob])).toBeNull();
  });

  it('returns null when every role has ended', () => {
    expect(findCurrentRole([pastJob])).toBeNull();
  });
});

describe('findMostRecentRole', () => {
  it('returns the first work entry', () => {
    expect(findMostRecentRole([degree, pastJob, currentJob])).toBe(pastJob);
  });

  it('returns null when there is no work entry', () => {
    expect(findMostRecentRole([degree])).toBeNull();
  });
});

describe('buildHeadline', () => {
  it('uses the role title and organization', () => {
    expect(buildHeadline(currentJob, 'Between roles')).toBe('Engineer @ Acme');
  });

  it('prefers the role headline over its title', () => {
    expect(buildHeadline({ ...currentJob, headline: 'Lead' }, 'Between roles')).toBe('Lead @ Acme');
  });

  it('falls back to the between roles headline', () => {
    expect(buildHeadline(null, 'Between roles')).toBe('Between roles');
  });
});

describe('buildMetaDescription', () => {
  it('describes the current role', () => {
    expect(buildMetaDescription('Sam', currentJob, 'Between roles')).toBe('Sam - Engineer at Acme');
  });

  it('falls back to the between roles headline', () => {
    expect(buildMetaDescription('Sam', null, 'Between roles')).toBe('Sam - Between roles');
  });
});

describe('buildAboutIntro', () => {
  it('links the current employer and uses the employed blurb', () => {
    expect(buildAboutIntro(currentJob, currentJob)).toEqual([
      'I\'m a Engineer at ',
      { text: 'Acme', href: 'https://acme.test/' },
      ', building things.',
    ]);
  });

  it('uses the past blurb when there is no current role', () => {
    const ended = { ...currentJob, end: 'Dec 2025' };
    expect(buildAboutIntro(null, ended)).toEqual([
      'I\'m a Engineer, most recently at ',
      { text: 'Acme', href: 'https://acme.test/' },
      ', where I built things.',
    ]);
  });

  it('leaves the employer as plain text when it has no url', () => {
    expect(buildAboutIntro(null, pastJob)).toEqual(['I\'m a Developer, most recently at ', 'Globex', '.']);
  });

  it('uses a custom role phrase when the blurb has one', () => {
    const role = { ...pastJob, aboutBlurb: { role: 'I lead a squad' } };
    expect(buildAboutIntro(null, role)[0]).toBe('I lead a squad, most recently at ');
  });

  it('falls back to a generic sentence with no roles', () => {
    expect(buildAboutIntro(null, null)).toEqual(['I\'m a software engineer.']);
  });
});

describe('buildTimeline', () => {
  it('maps entries to labelled timeline items in order', () => {
    expect(buildTimeline([currentJob, degree])).toEqual([
      { label: 'Jan 2025 - Present', title: 'Engineer', organization: 'Acme', description: undefined },
      { label: '2016 - 2020', title: 'B.Sc.', organization: 'DCU', description: undefined },
    ]);
  });
});

describe('buildProfile', () => {
  it('builds every derived field from the site data', () => {
    const profile = buildProfile('Graham Bartley', experience);
    expect(profile.headline).toBe('Staff Software Engineer @ Toast');
    expect(profile.metaDescription).toBe('Graham Bartley - Staff Software Engineer at Toast');
    expect(profile.aboutIntro[1]).toEqual({ text: 'Toast', href: 'https://pos.toasttab.com/' });
    expect(profile.timeline).toHaveLength(experience.entries.length);
  });

  it('uses the between roles headline when no role is current', () => {
    const profile = buildProfile('Sam', { entries: [pastJob], betweenRolesHeadline: 'Between roles' });
    expect(profile.headline).toBe('Between roles');
  });
});
