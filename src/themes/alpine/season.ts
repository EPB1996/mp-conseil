// Moves the scene through one year as the page scrolls.
// Each "clearing" (open gap between two sheets) carries one season change, so
// colours never shift behind a paragraph being read, whatever the language.
// The script only writes mixing ratios; the colours stay in theme.css, so a
// colour set switch needs no work here. It also lets sheets rise into place and
// dissolve before they reach the menu, which has no background of its own.

import { keepSettings } from '../shared/links';
import { between, clamp, onScroll } from '../shared/scroll';

const root = document.documentElement;
const scene = document.querySelector<HTMLElement>('.al-scene');
const clearings = [...document.querySelectorAll<HTMLElement>('[data-clearing]')];
const sheets = [...document.querySelectorAll<HTMLElement>('.al-sheet')];

const bar = document.querySelector<HTMLElement>('.al-top');
const FADE = 28; // px over which a sheet dissolves below the menu

const off = () => root.dataset.motion === 'off';

let ranges: [number, number][] = [];
let last = '';

function paint(season: number, page: number) {
  if (!scene) return;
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

let barHeight = 0;
// Page positions from the layout, so a sheet still rising into place counts as arrived.
let tops: number[] = [];

function dissolve(y: number) {
  for (const [i, sheet] of sheets.entries()) {
    const cut = barHeight - (tops[i] - y);
    if (cut > -FADE) {
      sheet.style.setProperty('--cut', `${cut.toFixed(1)}px`);
      sheet.setAttribute('data-cut', '');
    } else sheet.removeAttribute('data-cut');
  }
}

function measure() {
  barHeight = bar?.offsetHeight ?? 0;
  tops = sheets.map((sheet) => sheet.offsetTop);
  const vh = window.innerHeight;
  const maxScroll = Math.max(1, root.scrollHeight - vh);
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
  // Neighbouring clearings: finish one season before the next one starts.
  ranges.forEach((range, i) => {
    if (ranges[i + 1]) range[1] = Math.min(range[1], ranges[i + 1][0]);
  });
  last = '';
  refresh();
}

let refresh = () => {};

if (scene) {
  // 0 = winter … 4 = dusk. With motion off the scene stays in winter.
  refresh = onScroll(
    ({ y, page }) => {
      paint(ranges.reduce((sum, [a, b]) => sum + between(y, a, b), 0), page);
      dissolve(y);
    },
    () => {
      paint(0, 1);
      sheets.forEach((sheet) => sheet.removeAttribute('data-cut'));
    },
  );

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

  window.addEventListener('resize', measure);
  window.addEventListener('themepanel:change', measure);
  new ResizeObserver(measure).observe(document.body);
  keepSettings('.al-langs a');
  measure();
}
