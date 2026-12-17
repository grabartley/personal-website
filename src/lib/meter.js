const CELLS = 50;
const REST = 20;
const digitsOf = (text) => [...text].filter((char) => /\d/.test(char)).map(Number);

export const strip = `"${Array.from({ length: CELLS }, (_, cell) => cell % 10).join('\\A ')}"`;

export const position = (cell) => `translateY(${(-100 * cell) / CELLS}%)`;

const wheel = (char) =>
  /\d/.test(char) ? `<span class="digit" data-char="${char}" style="--rest: ${position(REST + Number(char))}"></span>` : `<span data-char="${char}"></span>`;

export const meterHtml = (text) => `<span class="visually-hidden">${text}</span><span aria-hidden="true">${[...text].map(wheel).join('')}</span>`;

export function rolls(fromText, toText, direction) {
  const before = digitsOf(fromText);
  const after = digitsOf(toText);
  const shift = before.length - after.length;
  let carry = false;
  return after.map((digit, index) => {
    const previous = before[index + shift] ?? 0;
    const steps = ((((digit - previous) * direction) % 10) + 10) % 10 + (carry ? 10 : 0);
    carry ||= digit !== previous;
    return [REST + digit - direction * steps, REST + digit];
  });
}
