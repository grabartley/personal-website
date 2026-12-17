const CELLS = 50;
const REST = 20;
const digitsOf = (text) => [...text].filter((char) => /\d/.test(char)).map(Number);

export const strip = `"${Array.from({ length: CELLS }, (_, cell) => cell % 10).join('\\A ')}"`;

export const position = (cell) => `translateY(${(-100 * cell) / CELLS}%)`;

export const meterHtml = (text) =>
  text.replace(/\d/g, (digit) => `<span class="digit" style="--rest: ${position(REST + Number(digit))}">${digit}</span>`);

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
