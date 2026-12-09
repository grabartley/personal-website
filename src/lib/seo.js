export function buildPersonSchema({ name, url }, currentRole, profileLinks) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    url,
    sameAs: profileLinks.map((link) => link.href),
    ...(currentRole && {
      jobTitle: currentRole.title,
      worksFor: { '@type': 'Organization', name: currentRole.organization },
    }),
  };
}
