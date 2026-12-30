// One scroll clock for the themes: a single passive scroll listener and one
// requestAnimationFrame for every subscriber. It rests while the tab is hidden
// and does nothing while <html data-motion="off">.

export interface ScrollState {
  /** window.scrollY */
  y: number;
  /** viewport height */
  vh: number;
  /** largest possible scrollY */
  max: number;
  /** page progress, 0 to 1 */
  page: number;
}

export const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Progress of y through [start, end], 0 to 1. */
export const between = (y: number, start: number, end: number) => clamp((y - start) / Math.max(1, end - start));

/** 0 when the element's top enters at the bottom of the screen, 1 when its bottom leaves at the top. */
export function elementProgress(el: Element, vh = window.innerHeight) {
  const box = el.getBoundingClientRect();
  return clamp((vh - box.top) / Math.max(1, vh + box.height));
}

interface Subscriber {
  update: (state: ScrollState) => void;
  /** Called instead of update while motion is off: put the finished, still state back. */
  still?: () => void;
}

const root = document.documentElement;
const subscribers: Subscriber[] = [];
let frame = 0;

function run() {
  frame = 0;
  if (root.dataset.motion === 'off') {
    subscribers.forEach((s) => s.still?.());
    return;
  }
  const y = window.scrollY;
  const vh = window.innerHeight;
  const max = Math.max(0, root.scrollHeight - vh);
  const state = { y, vh, max, page: max ? clamp(y / max) : 1 };
  subscribers.forEach((s) => s.update(state));
}

function schedule() {
  if (!document.hidden) frame ||= requestAnimationFrame(run);
}

/** Returns a function to call after re-measuring, to run the next frame. */
export function onScroll(update: Subscriber['update'], still?: Subscriber['still']) {
  if (!subscribers.length) {
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('themepanel:change', schedule);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return schedule();
      cancelAnimationFrame(frame);
      frame = 0;
    });
  }
  subscribers.push({ update, still });
  schedule();
  return schedule;
}
