import { describe, expect, it } from 'vitest';
import { socialCardMarkup } from './social-card.js';

const portrait = { src: 'data:image/png;base64,AAAA', width: 1000, height: 1100 };

function findAll(node, matches, found = []) {
  if (node === null || typeof node !== 'object') return found;
  if (matches(node)) found.push(node);
  [node.props.children].flat().forEach((child) => findAll(child, matches, found));
  return found;
}

describe('socialCardMarkup', () => {
  const colors = { bg: '#fff', ink: '#111', panel: '#ccc' };
  const card = socialCardMarkup({ name: 'Ada Lovelace', portrait, colors });

  it('puts each word of the name on its own line', () => {
    const lines = findAll(card, (node) => typeof node.props.children === 'string');
    expect(lines.map((line) => line.props.children)).toEqual(['Ada', 'Lovelace']);
  });

  it('shows the portrait unfiltered and in proportion', () => {
    const [photo, ...others] = findAll(card, (node) => node.type === 'img');
    expect(others).toHaveLength(0);
    expect(photo.props.src).toBe(portrait.src);
    expect(photo.props.height / photo.props.width).toBeCloseTo(1.1, 2);
    expect(photo.props.style.filter).toBeUndefined();
  });

  it('fills the whole card with the given colours', () => {
    expect(card.props.style).toMatchObject({ width: '100%', height: '100%', background: '#fff', color: '#111' });
    expect(findAll(card, (node) => node.props.style?.background === '#ccc')).toHaveLength(1);
  });
});
