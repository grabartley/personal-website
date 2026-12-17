const CELLS = 50;
const REST = 20;
const split = (text) => {
  const [whole, fraction = ''] = text.replace(/[^\d.]/g, '').split('.');
  return { whole, fraction };
};

export const strip = `"${Array.from({ length: CELLS }, (_, cell) => cell % 10).join('\\A ')}"`;

export const position = (cell) => `translateY(${(-100 * cell) / CELLS}%)`;

const wheel = (char) =>
  /\d/.test(char) ? `<span class="digit" data-char="${char}" style="--rest: ${position(REST + Number(char))}"></span>` : `<span data-char="${char}"></span>`;

export const meterHtml = (text) => `<span class="visually-hidden">${text}</span><span aria-hidden="true">${[...text].map(wheel).join('')}</span>`;

export function rolls(fromText, toText, direction) {
  const before = split(fromText);
  const after = split(toText);
  const wholeWidth = Math.max(before.whole.length, after.whole.length);
  const fractionWidth = Math.max(before.fraction.length, after.fraction.length);
  const align = ({ whole, fraction }) => [...(whole.padStart(wholeWidth, '0') + fraction.padEnd(fractionWidth, '0'))].map(Number);
  const previous = align(before);
  const first = wholeWidth - after.whole.length;
  const last = wholeWidth + after.fraction.length;
  let carry = false;
  return align(after).flatMap((digit, index) => {
    const steps = ((((digit - previous[index]) * direction) % 10) + 10) % 10 + (carry ? 10 : 0);
    carry ||= digit !== previous[index];
    return index >= first && index < last ? [[REST + digit - direction * steps, REST + digit]] : [];
  });
}
