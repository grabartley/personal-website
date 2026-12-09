function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
}

export function formatPeriod(entry, presentLabel) {
  return `${entry.start} - ${entry.end || presentLabel}`;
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

export function buildAboutIntro(currentRole, mostRecentRole, { about, organizations }) {
  const role = currentRole || mostRecentRole;
  if (!role) {
    return [about.noRole + about.ending];
  }
  const organization = organizations[role.organization] ?? {};
  const blurb = {
    role: fill(about.role, role),
    employed: about.ending,
    past: about.ending,
    ...role.aboutBlurb,
  };
  const employed = Boolean(currentRole);
  return [
    blurb.role + (employed ? about.employedConnector : about.pastConnector),
    organization.url ? { text: role.organization, href: organization.url } : role.organization,
    fill(employed ? blurb.employed : blurb.past, organization),
  ];
}

export function buildTimeline(entries, presentLabel) {
  return entries.map((entry) => ({
    label: formatPeriod(entry, presentLabel),
    title: entry.title,
    organization: entry.organization,
    description: entry.description,
  }));
}

export function buildProfile(name, experience) {
  const { entries, labels } = experience;
  const currentRole = findCurrentRole(entries);
  return {
    currentRole,
    headline: buildHeadline(currentRole, labels.betweenRoles),
    metaDescription: buildMetaDescription(name, currentRole, labels.betweenRoles),
    aboutIntro: buildAboutIntro(currentRole, findMostRecentRole(entries), experience),
    timeline: buildTimeline(entries, labels.present),
  };
}
