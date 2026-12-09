import { describe, expect, it } from 'vitest';
import SiteHeader from './SiteHeader.astro';
import { render } from '../test/render.js';

const links = [
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

describe('SiteHeader', () => {
  it('renders the brand, the links and a menu button wired to the list', async () => {
    const html = await render(SiteHeader, { props: { homeHref: '#top', links } });
    const button = html.querySelector('.menu-toggle');
    expect(html.querySelector('nav').getAttribute('aria-label')).toBe('Main');
    expect(html.querySelector('.brand').getAttribute('href')).toBe('#top');
    expect(html.querySelector('.brand').textContent).toBe('Graham Bartley');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(html.querySelector(`#${button.getAttribute('aria-controls')}`).tagName).toBe('UL');
    expect([...button.querySelectorAll('[data-when]')].map((label) => label.textContent)).toEqual(['Menu', 'Close']);
    expect([...html.querySelectorAll('.links a')].map((link) => [link.getAttribute('href'), link.textContent])).toEqual([
      ['#about', 'About'],
      ['#contact', 'Contact'],
    ]);
  });

  it('puts the menu button before the links and the theme button after them', async () => {
    const html = await render(SiteHeader, { props: { homeHref: '#top', links } });
    const order = ['.brand', '.menu-toggle', '.links', '.theme-toggle'];
    const nodes = [...html.querySelectorAll('nav > *')].slice(0, order.length);
    expect(nodes.map((node, index) => node.matches(order[index]))).toEqual([true, true, true, true]);
  });

  it('has no menu when there are no links', async () => {
    const html = await render(SiteHeader, { props: { homeHref: '/' } });
    expect(html.querySelector('.menu-toggle')).toBeNull();
    expect(html.querySelector('.links')).toBeNull();
    expect(html.querySelector('.theme-toggle')).not.toBeNull();
  });
});
