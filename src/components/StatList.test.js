import { describe, expect, it } from 'vitest';
import StatList from './StatList.astro';
import { render } from '../test/render.js';

const items = [
  { stat: 'github.yearsOnGitHub', label: 'Years on GitHub' },
  { stat: 'nothing.here', label: 'Missing' },
  { stat: 'voicedDialogue.latestVersion', label: 'latest release' },
];

describe('StatList', () => {
  it('renders a labelled value for each stat that has one', async () => {
    const html = await render(StatList, { props: { items, class: 'extra' } });
    expect(html.querySelector('dl').className).toBe('stats extra');
    expect([...html.querySelectorAll('dt')].map((label) => label.textContent)).toEqual([
      'Years on GitHub',
      'latest release',
    ]);
    expect([...html.querySelectorAll('dd [data-stat]')].map((value) => value.dataset.stat)).toEqual([
      'github.yearsOnGitHub',
      'voicedDialogue.latestVersion',
    ]);
    expect(html.querySelector('dd').textContent).toMatch(/^\d+$/);
  });
});
