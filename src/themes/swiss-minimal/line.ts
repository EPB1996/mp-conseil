// Draws the blue line as the page scrolls. The line's "tip" is an imaginary
// height on the screen: everything above it is drawn. Without this script, or
// with motion off, every piece stays in its finished CSS state.
//
// data-draw="y" | "x"  sets --p (0..1) on the box; CSS scales the stroke with it.
//                      data-run: scroll distance for a horizontal stroke (px).
//                      data-lag: start this many px after the tip arrives.
// data-draw="track"    like "x", but follows whichever way the box is shaped.
// data-draw="dot"      toggles .is-on when the tip passes its centre.
// data-draw="rule"     adds .is-drawn once, as soon as it is on screen.
// data-draw="loop"     adds .is-drawn once, when the tip has passed it.

import { keepSettings } from '../shared/links';
import { clamp, onScroll, type ScrollState } from '../shared/scroll';

const root = document.documentElement;
const page = document.querySelector<HTMLElement>('main.sm-page');

if (page) {
  const items = [...document.querySelectorAll<HTMLElement>('[data-draw]')].map((el) => ({
    el,
    type: el.dataset.draw!,
    lag: Number(el.dataset.lag ?? 0),
    top: 0,
    length: 1,
    p: '',
  }));
  const headline = page.querySelector<HTMLElement>('h1')!;
  // The grid's breakpoint: below it there is no free corner, so the logo stays away.
  const wide = window.matchMedia('(min-width: 64rem)');
  let headlineEnd = 0;

  const update = ({ y, vh, max: maxScroll }: ScrollState) => {
    // The logo left with the opening; it returns once it can no longer cut the headline.
    root.toggleAttribute('data-intro-return', wide.matches && y >= headlineEnd);
    // Subtle: the tip sits low, so the line is nearly always already there.
    let tip = y + vh * (root.dataset.motion === 'subtle' ? 0.92 : 0.6);
    // Rules are not part of the line: they draw as soon as they come into view.
    const entry = y + vh * 0.92;
    // Near the end of the page the tip runs to the bottom edge, so the line can arrive.
    const ramp = vh * 0.4;
    tip += Math.max(0, ramp - (maxScroll - y));

    for (const item of items) {
      const passed = tip - item.top - item.lag;
      if (item.type === 'dot') item.el.classList.toggle('is-on', passed >= item.length / 2);
      else if (item.type === 'rule' || item.type === 'loop') {
        const seen = item.type === 'rule' ? entry > item.top : passed >= item.length;
        if (seen) item.el.classList.add('is-drawn');
      } else {
        const p = clamp(passed / item.length).toFixed(3);
        if (p !== item.p) item.el.style.setProperty('--p', (item.p = p));
      }
    }
  };

  const measure = () => {
    for (const item of items) {
      const box = item.el.getBoundingClientRect();
      item.top = box.top + window.scrollY;
      item.length = item.el.dataset.run ? Number(item.el.dataset.run) : Math.max(1, box.height - item.lag);
    }
    headlineEnd = headline.getBoundingClientRect().bottom + window.scrollY;
    refresh();
  };

  const refresh = onScroll(update, () => root.removeAttribute('data-intro-return'));

  const arm = () => {
    const on = root.dataset.motion !== 'off';
    root.classList.toggle('sm-armed', on);
    if (!on) {
      for (const item of items) {
        item.el.style.removeProperty('--p');
        item.el.classList.remove('is-on', 'is-drawn');
        item.p = '';
      }
    }
    measure();
  };

  window.addEventListener('resize', measure);
  // Fonts, language and layout changes all change the page height.
  new ResizeObserver(measure).observe(document.body);
  document.fonts.ready.then(measure);
  window.addEventListener('themepanel:change', arm);
  arm();

  keepSettings('.sm-languages a');
}
