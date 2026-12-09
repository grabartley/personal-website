import about from '../data/about.json';
import press from '../data/press.json';
import experience from '../data/experience.json';
import honours from '../data/honours.json';
import projects from '../data/projects.json';
import numbers from '../data/numbers.json';
import contact from '../data/contact.json';

export function toNavLinks(sections) {
  return sections.map(({ id, navLabel }) => ({ href: `#${id}`, label: navLabel }));
}

export const sections = [about, press, experience, honours, projects, numbers, contact];
export const navLinks = toNavLinks(sections);
