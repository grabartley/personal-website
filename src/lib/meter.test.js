import { describe, expect, it } from 'vitest';
import { meterHtml, position, rolls, strip } from './meter.js';

describe('position', () => {
  it('moves the strip up one fiftieth per cell', () => {
    expect(position(0)).toBe('translateY(0%)');
    expect(position(25)).toBe('translateY(-50%)');
  });
});

describe('strip', () => {
  it('lists the digits nought to nine five times as one CSS string', () => {
    const cells = strip.slice(1, -1).split('\\A ');
    expect(cells).toHaveLength(50);
    expect(cells.every((cell, index) => cell === String(index % 10))).toBe(true);
  });
});

describe('meterHtml', () => {
  const render = (text) => {
    const element = document.createElement('span');
    element.innerHTML = meterHtml(text);
    return element;
  };

  it('keeps the text exactly as given, for screen readers and copying', () => {
    const element = render('14.2K');
    expect(element.textContent).toBe('14.2K');
    expect(element.querySelector('.visually-hidden').textContent).toBe('14.2K');
  });

  it('draws every character in a hidden meter that adds no text', () => {
    const meter = render('14.2K').querySelector('[aria-hidden="true"]');
    expect(meter.textContent).toBe('');
    expect([...meter.children].map((char) => char.dataset.char).join('')).toBe('14.2K');
  });

  it('gives each digit a wheel resting on that digit', () => {
    const digits = [...render('14.2K').querySelectorAll('.digit')];
    expect(digits.map((digit) => digit.dataset.char)).toEqual(['1', '4', '2']);
    expect(digits.map((digit) => digit.style.getPropertyValue('--rest'))).toEqual([21, 24, 22].map(position));
  });
});

const shownAt = (cell) => cell % 10;

describe('rolls', () => {
  it('starts each wheel on the old digit and ends on the new one', () => {
    for (const [from, to, direction, start] of [
      ['196', '205', 1, '196'],
      ['8', '2', 1, '8'],
      ['205', '196', -1, '205'],
      ['1.44K', '1.5K', 1, '14'],
      ['1.5K', '1.44K', -1, '150'],
      ['14.2K', '14.21K', 1, '1420'],
      ['99', '100', 1, '099'],
    ]) {
      const cells = rolls(from, to, direction);
      expect(cells.map(([cell]) => shownAt(cell)).join('')).toBe(start);
      expect(cells.map(([, cell]) => shownAt(cell)).join('')).toBe(to.replace(/\D/g, ''));
    }
  });

  it('rolls a digit forward when the value goes up', () => {
    expect(rolls('3', '5', 1)).toEqual([[23, 25]]);
  });

  it('rolls a digit backward when the value goes down', () => {
    expect(rolls('5', '3', -1)).toEqual([[25, 23]]);
  });

  it('wraps past nine going up and past zero going down', () => {
    expect(rolls('8', '2', 1)).toEqual([[18, 22]]);
    expect(rolls('2', '8', -1)).toEqual([[32, 28]]);
  });

  it('spins every digit to the right of a change one extra turn', () => {
    expect(rolls('196', '205', 1)).toEqual([
      [21, 22],
      [9, 20],
      [6, 25],
    ]);
  });

  it('leaves digits before the first change still', () => {
    expect(rolls('123', '124', 1)).toEqual([
      [21, 21],
      [22, 22],
      [23, 24],
    ]);
  });

  it('lines digits up on the decimal point', () => {
    expect(rolls('1.44K', '1.5K', 1)).toEqual([
      [21, 21],
      [24, 25],
    ]);
    expect(rolls('14.2K', '14.21K', 1)).toEqual([
      [21, 21],
      [24, 24],
      [22, 22],
      [20, 21],
    ]);
  });

  it('lines whole numbers up from the right and treats new digits as zero', () => {
    expect(rolls('99', '100', 1)).toEqual([
      [20, 21],
      [9, 20],
      [9, 20],
    ]);
  });

  it('stays inside the strip for the longest rolls', () => {
    for (const [start] of [...rolls('0000', '9999', 1), ...rolls('9999', '0000', -1)]) {
      expect(start).toBeGreaterThanOrEqual(0);
      expect(start).toBeLessThan(50);
    }
  });
});
