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

const about = {
  role: 'I am a {title}',
  noRole: 'I am an engineer',
  employedConnector: ' at ',
  pastConnector: ', most recently at ',
  ending: '.',
};
const organizations = { Acme: { url: 'https://acme.test/', mission: 'making anvils' } };
const copy = { about, organizations };
const currentJob = {
  type: 'work',
  start: 'Jan 2025',
  title: 'Engineer',
  organization: 'Acme',
  aboutBlurb: { employed: ', {mission} daily.', past: ', where I spent years {mission}.' },
};
const pastJob = { type: 'work', start: 'Jan 2020', end: 'Dec 2024', title: 'Developer', organization: 'Globex' };
const degree = { type: 'education', start: '2016', end: '2020', title: 'B.Sc.', organization: 'DCU' };

describe('formatPeriod', () => {
  it('joins start and end', () => {
    expect(formatPeriod(pastJob, 'Present')).toBe('Jan 2020 - Dec 2024');
  });

  it('uses the present label when there is no end', () => {
    expect(formatPeriod(currentJob, 'Now')).toBe('Jan 2025 - Now');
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
  it('links the current employer and fills the employed blurb', () => {
    expect(buildAboutIntro(currentJob, currentJob, copy)).toEqual([
      'I am a Engineer at ',
      { text: 'Acme', href: 'https://acme.test/' },
      ', making anvils daily.',
    ]);
  });

  it('uses the past blurb when there is no current role', () => {
    expect(buildAboutIntro(null, { ...currentJob, end: 'Dec 2025' }, copy)).toEqual([
      'I am a Engineer, most recently at ',
      { text: 'Acme', href: 'https://acme.test/' },
      ', where I spent years making anvils.',
    ]);
  });

  it('leaves an unknown employer as plain text with the default ending', () => {
    expect(buildAboutIntro(null, pastJob, copy)).toEqual(['I am a Developer, most recently at ', 'Globex', '.']);
  });

  it('uses a custom role phrase when the blurb has one', () => {
    const role = { ...pastJob, aboutBlurb: { role: 'I lead a squad' } };
    expect(buildAboutIntro(null, role, copy)[0]).toBe('I lead a squad, most recently at ');
  });

  it('drops a placeholder the organization has no value for', () => {
    const role = { ...pastJob, aboutBlurb: { past: ', {mission}.' } };
    expect(buildAboutIntro(null, role, copy)[2]).toBe(', .');
  });

  it('falls back to a generic sentence with no roles', () => {
    expect(buildAboutIntro(null, null, copy)).toEqual(['I am an engineer.']);
  });
});

describe('buildTimeline', () => {
  it('maps entries to labelled timeline items in order', () => {
    expect(buildTimeline([currentJob, degree], 'Present')).toEqual([
      { label: 'Jan 2025 - Present', title: 'Engineer', organization: 'Acme', description: undefined },
      { label: '2016 - 2020', title: 'B.Sc.', organization: 'DCU', description: undefined },
    ]);
  });
});

describe('buildProfile', () => {
  it('builds every derived field from the site data', () => {
    const profile = buildProfile('Graham Bartley', experience);
    expect(profile.currentRole.organization).toBe('Toast');
    expect(profile.headline).toBe('Staff Software Engineer @ Toast');
    expect(profile.metaDescription).toBe('Graham Bartley - Staff Software Engineer at Toast');
    expect(profile.aboutIntro).toEqual([
      'I\'m a Staff Software Engineer at ',
      { text: 'Toast', href: 'https://pos.toasttab.com/' },
      ', contributing to its mission of empowering the restaurant community to delight their guests, do what they love, and thrive.',
    ]);
    expect(profile.timeline).toHaveLength(experience.entries.length);
    expect(profile.timeline[0].label).toBe('Oct 2026 - Present');
  });

  it('uses the between roles headline when no role is current', () => {
    const profile = buildProfile('Sam', {
      ...copy,
      entries: [pastJob],
      labels: { present: 'Present', betweenRoles: 'Between roles' },
    });
    expect(profile.currentRole).toBeNull();
    expect(profile.headline).toBe('Between roles');
  });

  it('leaves no unfilled placeholder in the site data', () => {
    const ended = experience.entries.map((entry) => ({ end: 'Dec 2030', ...entry }));
    const intros = [
      buildProfile('Graham Bartley', experience).aboutIntro,
      buildProfile('Graham Bartley', { ...experience, entries: ended }).aboutIntro,
    ];
    expect(JSON.stringify(intros)).not.toMatch(/[{}]\w*\}|\{\w+/);
  });
});
