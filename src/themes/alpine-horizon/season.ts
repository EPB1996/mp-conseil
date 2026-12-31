// Two things follow the scroll position:
//  1. The scene draws back: over the first screen it zooms out from Alpine's big
//     range to a small one in the lowest fifth of the screen, and stays there.
//  2. The year: each "clearing" (open gap between two blocks) carries one season
//     change, so colours never shift behind a paragraph being read.
// The script writes only ratios and lengths; colours stay in theme.css, so a
// colour set switch needs no work here.

import { keepSettings } from '../shared/links';
import { between, clamp, onScroll } from '../shared/scroll';

const root = document.documentElement;
const land = document.querySelector<HTMLElement>('.ah-land');
const band = land?.querySelector<HTMLElement>('.ah-band');
const drawing = land?.querySelector<SVGSVGElement>('svg');
const clearings = [...document.querySelectorAll<HTMLElement>('[data-clearing]')];

// The drawing (Scene.astro) in its own units.
const WIDTH = 1600;
const HEIGHT = 600;
const SUMMIT = 504; // highest summit above the lower edge
const PANORAMA = 6200; // width including the side hills
const SUN = 1082; // x of the sun
const SUN_AT = 0.86; // where it ends up, as a share of the screen's width

// Custom properties written so far; removed again when motion is switched off.
const written = new Map<string, string>();
function write(name: string, value: string) {
  if (written.get(name) === value) return;
  written.set(name, value);
  root.style.setProperty(name, value);
}
function clear() {
  for (const name of written.keys()) root.style.removeProperty(name);
  written.clear();
}

let ranges: [number, number][] = [];
let full = SUMMIT; // height of the highest summit at full size, px
let small = 1; // scale of the scene once it has drawn back
let sunX = 0; // way of the sun to its place beside the text, in drawing units

function drawBack(y: number, vh: number) {
  const p = between(y, 0, vh * 0.95);
  const away = p * p * (3 - 2 * p);
  // Equal steps of `away` zoom by equal factors, which the eye reads as steady.
  const zoom = small ** away;
  write('--away', away.toFixed(4));
  write('--zoom', zoom.toFixed(4));
  write('--sun-x', `${sunX.toFixed(1)}px`);
  write('--ridge', `${(full * zoom).toFixed(1)}px`);
}

function paint(season: number, page: number) {
  const from = Math.min(3, Math.floor(season));
  const f = season - from;
  const pct = `${(f * 100).toFixed(1)}%`;
  for (const name of ['sky', 'far', 'near', 'ground', 'trees', 'disc']) {
    write(`--${name}`, `color-mix(in srgb, var(--s${from + 2}-${name}) ${pct}, var(--s${from + 1}-${name}))`);
  }
  for (const name of ['snow-low', 'snow-high']) {
    write(`--${name}`, `calc(var(--s${from + 1}-${name}) * ${(1 - f).toFixed(3)} + var(--s${from + 2}-${name}) * ${f.toFixed(3)})`);
  }
  write('--moon', clamp((season - 3.4) / 0.6).toFixed(3));
  write('--page', page.toFixed(3));
}

let refresh = () => {};

function measure() {
  if (!band || !drawing) return;
  const vh = window.innerHeight;
  const width = drawing.clientWidth;
  const unit = Math.max(width / WIDTH, drawing.clientHeight / HEIGHT); // "slice"
  full = SUMMIT * unit;
  small = Math.min(1, Math.max(band.offsetHeight / full, width / (PANORAMA * unit)));

  // Screen x of a point is ((x - 800) * unit + (width - vw) / 2) * small + vw / 2.
  const vw = land!.clientWidth;
  const shifted = parseFloat(getComputedStyle(root).getPropertyValue('--disc-x')) || 0;
  sunX = (((SUN_AT - 0.5) * vw) / small - (width - vw) / 2) / unit + WIDTH / 2 - SUN - shifted;

  const maxScroll = Math.max(1, root.scrollHeight - vh);
  ranges = clearings.map((el) => {
    const box = el.getBoundingClientRect();
    const start = box.top + window.scrollY + box.height / 2 - vh * 0.85;
    return [start, Math.min(start + vh * 0.6, maxScroll)];
  });
  // Neighbouring clearings: finish one season before the next one starts.
  ranges.forEach((range, i) => {
    if (ranges[i + 1]) range[1] = Math.min(range[1], ranges[i + 1][0]);
  });
  refresh();
}

if (land) {
  // 0 = winter … 4 = dusk. With motion off theme.css shows the small range in winter.
  refresh = onScroll(({ y, vh, page }) => {
    drawBack(y, vh);
    paint(ranges.reduce((sum, [a, b]) => sum + between(y, a, b), 0), page);
  }, clear);

  window.addEventListener('resize', measure);
  window.addEventListener('themepanel:change', measure);
  new ResizeObserver(measure).observe(document.body);
  keepSettings('.ah-langs a');
  measure();
}
