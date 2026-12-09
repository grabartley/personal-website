export const externalLink = { target: '_blank', rel: 'noreferrer nofollow' };

export function isExternal(href) {
  return /^https?:\/\//.test(href);
}

export function linkAttributes(href) {
  return isExternal(href) ? { href, ...externalLink } : { href };
}
