import { describe, expect, it } from 'vitest';
import site from '../data/site.json';
import LiveNote from './LiveNote.astro';
import { render } from '../test/render.js';

describe('LiveNote', () => {
  it('renders a decorative dot before the live label', async () => {
    const html = await render(LiveNote);
    const note = html.querySelector('p.live-note');
    const dot = note.querySelector('.live-dot');
    expect(dot.getAttribute('aria-hidden')).toBe('true');
    expect(note.firstElementChild).toBe(dot);
    expect(note.textContent.trim()).toBe(site.labels.live);
  });
});
