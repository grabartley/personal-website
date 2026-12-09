export function toNavLinks(sections) {
  return sections.map(({ id, navLabel }) => ({ href: `#${id}`, label: navLabel }));
}
