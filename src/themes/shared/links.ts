// Language links on the page keep the chosen colours, fonts and motion.
export function keepSettings(selector: string) {
  const apply = () =>
    document.querySelectorAll<HTMLAnchorElement>(selector).forEach((link) => (link.search = location.search));
  window.addEventListener('themepanel:change', apply);
  apply();
}
