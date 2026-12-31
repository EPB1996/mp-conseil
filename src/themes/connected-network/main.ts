// Page behaviour: starts the network and the line, and follows the motion and
// colour switches. All themes share one route, so this script can be bundled
// into other themes' pages; it does nothing there.
import { createNetwork, type Motion } from './network';
import { createThread } from './thread';
import { keepSettings } from '../shared/links';

const root = document.documentElement;

function init() {
  root.classList.add('cn-js');
  keepSettings('.cn-langs a, .cn-footer a');
  const wrap = document.querySelector<HTMLElement>('.cn-page')!;
  const canvas = document.querySelector<HTMLCanvasElement>('.cn-canvas')!;
  const frame = wrap.querySelector<HTMLElement>('.cn-hero-art')!;
  const network = createNetwork(canvas, frame);
  const thread = createThread(wrap);
  network.onFrame(thread.step);
  const marks = [...wrap.querySelectorAll<HTMLElement>('#services, #approach, #contact')];
  network.setSections(() => marks.map((el) => el.getBoundingClientRect().top + window.scrollY));
  // The closing block: the two portrait rings are nodes of the network.
  const faces = [...wrap.querySelectorAll<HTMLElement>('.cn-face')];
  const mark = wrap.querySelector<HTMLElement>('.cn-mark');
  const end = wrap.querySelector<HTMLElement>('.cn-end');
  if (faces.length === 2 && mark && end) {
    const ring = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.bottom - r.width / 2, r: r.width / 2 };
    };
    network.setClosing(() => {
      const m = mark.getBoundingClientRect();
      const e = end.getBoundingClientRect();
      return {
        rings: [ring(faces[0]), ring(faces[1])],
        mark: { top: m.top, bottom: m.bottom },
        end: { x: e.left + e.width / 2, y: e.top + e.height / 2 },
        arrived: (on) => end.classList.toggle('is-lit', on),
      };
    });
  }

  // Short fade for text as it arrives.
  const reveal = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        reveal.unobserve(entry.target);
      }),
    { rootMargin: '0px 0px -8% 0px' },
  );
  wrap.querySelectorAll('.cn-reveal').forEach((el) => reveal.observe(el));

  let motion = '';
  const apply = () => {
    network.refreshColours();
    const next = (root.dataset.motion ?? 'full') as Motion;
    const changed = next !== motion;
    motion = next;
    root.classList.toggle('cn-live', next !== 'off');
    if (changed) {
      thread.setAnimated(next !== 'off');
      network.setMotion(next);
    }
    // After the intro has reserved or released its screen.
    requestAnimationFrame(thread.build);
  };

  let pending = 0;
  const rebuild = () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(thread.build);
  };
  // Font switches, language text and window size all change the layout.
  new ResizeObserver(rebuild).observe(wrap);
  window.addEventListener('resize', rebuild);
  window.addEventListener('load', rebuild);
  document.fonts?.ready.then(rebuild);
  window.addEventListener('themepanel:change', apply);
  apply();
}

if (root.dataset.theme === 'connected-network') init();
