export function applyCurrentYear(root, now = new Date()) {
  for (const element of root.querySelectorAll('[data-current-year]')) {
    element.textContent = String(now.getFullYear());
  }
}
