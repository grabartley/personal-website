const aboutCopy = {
  employedConnector: ' at ',
  pastConnector: ', most recently at ',
  noEmployer: '.',
};

function defaultAboutBlurb(role) {
  return {
    role: role ? `I'm a ${role.title}` : 'I\'m a software engineer',
    employed: '.',
    past: '.',
  };
}

export function formatPeriod(entry) {
  return `${entry.start} - ${entry.end || 'Present'}`;
}

export function findCurrentRole(entries) {
  return entries.find((entry) => entry.type === 'work' && !entry.end) || null;
}

export function findMostRecentRole(entries) {
  return entries.find((entry) => entry.type === 'work') || null;
}

export function buildHeadline(currentRole, betweenRolesHeadline) {
  if (!currentRole) {
    return betweenRolesHeadline;
  }
  return `${currentRole.headline || currentRole.title} @ ${currentRole.organization}`;
}

export function buildMetaDescription(name, currentRole, betweenRolesHeadline) {
  const role = currentRole
    ? `${currentRole.title} at ${currentRole.organization}`
    : betweenRolesHeadline;
  return `${name} - ${role}`;
}

export function buildAboutIntro(currentRole, mostRecentRole) {
  const role = currentRole || mostRecentRole;
  const blurb = { ...defaultAboutBlurb(role), ...role?.aboutBlurb };
  if (!role) {
    return [blurb.role + aboutCopy.noEmployer];
  }
  const employed = Boolean(currentRole);
  const employer = role.organizationUrl
    ? { text: role.organization, href: role.organizationUrl }
    : role.organization;
  return [
    blurb.role + (employed ? aboutCopy.employedConnector : aboutCopy.pastConnector),
    employer,
    employed ? blurb.employed : blurb.past,
  ];
}

export function buildTimeline(entries) {
  return entries.map((entry) => ({
    label: formatPeriod(entry),
    title: entry.title,
    organization: entry.organization,
    description: entry.description,
  }));
}

export function buildProfile(name, { entries, betweenRolesHeadline }) {
  const currentRole = findCurrentRole(entries);
  return {
    headline: buildHeadline(currentRole, betweenRolesHeadline),
    metaDescription: buildMetaDescription(name, currentRole, betweenRolesHeadline),
    aboutIntro: buildAboutIntro(currentRole, findMostRecentRole(entries)),
    timeline: buildTimeline(entries),
  };
}
