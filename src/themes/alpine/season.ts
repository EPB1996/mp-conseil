// Moves the scene through one year as the page scrolls.
// Each "clearing" (open gap between two sheets) carries one season change, so
// colours never shift behind a paragraph being read, whatever the language.
// The script only writes mixing ratios; the colours stay in theme.css, so a
// colour set switch needs no work here. It also lets sheets rise into place.

const root = document.documentElement;
const scene = document.querySelector<HTMLElement>('.al-scene');
const clearings = [...document.querySelectorAll<HTMLElement>('[data-clearing]')];
const sheets = [...document.querySelectorAll<HTMLElement>('.al-sheet')];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const off = () => root.dataset.motion === 'off';

let ranges: [number, number][] = [];
let maxScroll = 1;
let frame = 0;
let last = '';

function update() {
  frame = 0;
  if (!scene) return;
  const y = window.scrollY;
  // 0 = winter … 4 = dusk. With motion off the scene stays in winter.
  const season = off() ? 0 : ranges.reduce((sum, [a, b]) => sum + clamp((y - a) / (b - a)), 0);
  const page = off() ? 1 : clamp(y / maxScroll);
  const key = `${season.toFixed(3)} ${page.toFixed(3)}`;
  if (key === last) return;
  last = key;

  const from = Math.min(3, Math.floor(season));
  const f = season - from;
  const pct = `${(f * 100).toFixed(1)}%`;
  for (const name of ['sky', 'far', 'near', 'ground', 'trees', 'disc']) {
    scene.style.setProperty(`--${name}`, `color-mix(in srgb, var(--s${from + 2}-${name}) ${pct}, var(--s${from + 1}-${name}))`);
  }
  for (const name of ['snow-low', 'snow-high']) {
    scene.style.setProperty(`--${name}`, `calc(var(--s${from + 1}-${name}) * ${1 - f} + var(--s${from + 2}-${name}) * ${f})`);
  }
  scene.style.setProperty('--moon', clamp((season - 3.4) / 0.6).toFixed(3));
  scene.style.setProperty('--page', page.toFixed(3));
}

const schedule = () => {
  frame ||= requestAnimationFrame(update);
};

function measure() {
  const vh = window.innerHeight;
  maxScroll = Math.max(1, root.scrollHeight - vh);
  ranges = clearings.map((el) => {
    const box = el.getBoundingClientRect();
    let start = box.top + window.scrollY + box.height / 2 - vh * 0.85;
    let end = start + vh * 0.6;
    // The last change must be complete at the bottom of the page.
    if (end > maxScroll) {
      end = maxScroll;
      start = Math.min(start, end - vh * 0.3);
    }
    return [start, end];
  });
  last = '';
  schedule();
}

// Sheets below the fold wait, then rise. Without script (or motion off) they are simply there.
const reveal = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
    entry.target.removeAttribute('data-wait');
    reveal.unobserve(entry.target);
  }
});
for (const sheet of sheets) {
  if (!off() && sheet.getBoundingClientRect().top > window.innerHeight) {
    sheet.setAttribute('data-wait', '');
    reveal.observe(sheet);
  }
}
// A keyboard jump into a waiting sheet must show it at once.
document.addEventListener('focusin', (e) => (e.target as Element).closest('[data-wait]')?.removeAttribute('data-wait'));

window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', measure);
window.addEventListener('themepanel:change', measure);
new ResizeObserver(measure).observe(document.body);
measure();
