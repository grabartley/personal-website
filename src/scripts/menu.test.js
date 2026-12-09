import { beforeEach, describe, expect, it } from 'vitest';
import { initMenu } from './menu.js';

let button;
let list;

const expanded = () => button.getAttribute('aria-expanded');
const press = (key) => document.dispatchEvent(new KeyboardEvent('keydown', { key }));

beforeEach(() => {
  document.body.innerHTML = `
    <button type="button" aria-expanded="false"></button>
    <ul><li><a href="#about"><span>About</span></a></li></ul>
  `;
  button = document.querySelector('button');
  list = document.querySelector('ul');
  initMenu(button, list);
});

describe('initMenu', () => {
  it('opens and closes when the button is clicked', () => {
    button.click();
    expect(expanded()).toBe('true');
    button.click();
    expect(expanded()).toBe('false');
  });

  it('closes when a link is chosen', () => {
    button.click();
    list.querySelector('span').click();
    expect(expanded()).toBe('false');
  });

  it('stays open when the list is clicked outside a link', () => {
    button.click();
    list.click();
    expect(expanded()).toBe('true');
  });

  it('closes on Escape and returns focus to the button', () => {
    button.click();
    list.querySelector('a').focus();
    press('Escape');
    expect(expanded()).toBe('false');
    expect(document.activeElement).toBe(button);
  });

  it('ignores Escape while closed and other keys while open', () => {
    press('Escape');
    expect(expanded()).toBe('false');
    button.click();
    press('Enter');
    expect(expanded()).toBe('true');
  });

  it('does nothing when the page has no menu', () => {
    expect(() => initMenu(null, null)).not.toThrow();
  });
});
