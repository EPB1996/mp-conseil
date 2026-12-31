// The one line that runs from the monogram to the dot beside the email button.
//
// It is an SVG laid over the page content wrapper (under the text), so it
// scrolls natively with the content. Its route is computed from the positions
// of the HTML dots marked data-node, and it draws itself as the reader goes
// down. Without JavaScript the dots and texts are simply there.

/** sharp: the line passes through this point exactly (a node), no rounding. */
type Point = { x: number; y: number; sharp?: boolean };

const SVG = 'http://www.w3.org/2000/svg';
const STEP = 6;

/** A polyline with rounded corners. */
/** How far left of the first step the line comes down to the row of steps. */
const OUT = 236;

function rounded(points: Point[], radius = 26): string {
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [p, c, n] = [points[i - 1], points[i], points[i + 1]];
    const a = Math.hypot(c.x - p.x, c.y - p.y);
    const b = Math.hypot(n.x - c.x, n.y - c.y);
    const r = c.sharp ? 0 : Math.min(radius, a / 2, b / 2);
    if (!a || !b) continue;
    d += `L${c.x + ((p.x - c.x) / a) * r} ${c.y + ((p.y - c.y) / a) * r}`;
    d += `Q${c.x} ${c.y} ${c.x + ((n.x - c.x) / b) * r} ${c.y + ((n.y - c.y) / b) * r}`;
  }
  const end = points[points.length - 1];
  return `${d}L${end.x} ${end.y}`;
}

export function createThread(wrap: HTMLElement) {
  const root = document.documentElement;
  const svg = wrap.querySelector<SVGSVGElement>('.cn-thread')!;
  const path = svg.querySelector<SVGPathElement>('.cn-thread-line')!;
  const loop = svg.querySelector<SVGGElement>('.cn-loop')!;
  const nodes = [...wrap.querySelectorAll<HTMLElement>('[data-node]')];

  let total = 0;
  let drawn = 0;
  let goal = 0;
  /** For each sample along the path: the lowest point (max y) reached so far. */
  let depths: number[] = [];
  let lengths = new Map<HTMLElement, number>();
  let origin = 0; // document y of the wrapper
  let animate = false;
  /** Viewport y of the foot of the fixed corner "p"; null when the logo is not fixed. */
  let pinned: number | null = null;

  const centre = (el: Element, base: DOMRect): Point => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top, sharp: true };
  };

  /** Where the line leaves the monogram: the foot of the blue "p". */
  function logoPoint(base: DOMRect): Point {
    const moving = root.hasAttribute('data-intro') && root.dataset.motion !== 'off';
    const target = document.querySelector<HTMLElement>('.li-target');
    const link = document.querySelector<HTMLElement>('.li-mono');
    pinned = null;
    if (moving && target) {
      // The corner logo is fixed. The line starts where it is at the top of the
      // page, and clip() cuts off whatever has scrolled above the "p".
      const w = target.offsetWidth;
      pinned = target.offsetTop + ((w * 508) / 640) * 0.9;
      return { x: target.offsetLeft + w * 0.47 - base.left, y: pinned - origin };
    }
    const r = link?.getBoundingClientRect() ?? new DOMRect(20, 16, 48, 0);
    return { x: r.left + r.width * 0.47 - base.left, y: r.top + window.scrollY + ((r.width * 508) / 640) * 0.9 - origin };
  }

  /** The line leaves the logo at every scroll position, never runs above it. */
  function clip() {
    svg.style.clipPath = pinned === null ? 'none' : `inset(${window.scrollY + pinned - origin}px -40px -40px -40px)`;
  }

  function build() {
    const base = wrap.getBoundingClientRect();
    origin = base.top + window.scrollY;
    svg.setAttribute('width', String(base.width));
    svg.setAttribute('height', String(base.height));

    const at = (name: string) => centre(wrap.querySelector(`[data-node="${name}"]`)!, base);
    const service = [0, 1, 2, 3, 4].map((i) => at(`service-${i}`));
    const cycle = [0, 1, 2, 3].map((i) => at(`cycle-${i}`));
    const start = logoPoint(base);
    const rail = start.x;
    const wide = window.matchMedia('(min-width: 64rem)').matches;
    // The cycle is entered and left from its left side, so no label is crossed.
    // Wide screens: three steps in a row, the fourth below the middle one.
    const row = Math.abs(cycle[0].y - cycle[2].y) < 4 && cycle[3].y > cycle[0].y + 20;
    const above = wrap.querySelector('.cn-cycle')!.getBoundingClientRect().top - base.top - (row ? 104 : 68);
    // Clear of the step texts, which reach about 8.5rem to each side of a dot.
    const side = wide ? (row ? Math.max(rail + 24, cycle[0].x - OUT) : cycle[0].x - 196) : rail;

    const points: Point[] = [start, { x: rail, y: service[0].y }, ...service];
    if (wide) {
      const right = base.width - rail;
      points.push({ x: right, y: service[4].y }, { x: right, y: above }, { x: side, y: above });
    }
    // The line ends in the cycle; from there on the network carries the page.
    points.push({ x: side, y: cycle[0].y }, ...(row ? cycle.slice(0, 3) : cycle));
    // Drop repeated points (on narrow screens the side is the rail itself).
    for (let i = points.length - 1; i > 0; i--) {
      if (Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y) < 1) points.splice(i, 1);
    }
    path.setAttribute('d', rounded(points));

    total = path.getTotalLength();
    depths = [];
    const samples: Point[] = [];
    let max = -Infinity;
    for (let s = 0; s <= total + STEP; s += STEP) {
      const p = path.getPointAtLength(Math.min(s, total));
      samples.push(p);
      max = Math.max(max, p.y);
      depths.push(max);
    }
    lengths = new Map(
      nodes.map((node) => {
        const c = centre(node, base);
        let best = 0;
        let bestD = Infinity;
        samples.forEach((p, i) => {
          const d = Math.hypot(p.x - c.x, p.y - c.y);
          if (d < bestD - 0.5) [best, bestD] = [i, d];
        });
        return [node, best * STEP];
      }),
    );
    // The fourth step is reached by the round return, once the line has ended.
    if (row) lengths.set(wrap.querySelector<HTMLElement>('[data-node="cycle-3"]')!, total);
    slowCrossing(samples, service, wrap.querySelector('.cn-wire')!.getBoundingClientRect().bottom - base.top);
    buildLoop(cycle);
    aim();
    if (!animate) drawn = goal;
    clip();
    paint();
  }

  /**
   * The five service dots sit on one row, so without this the line would cross
   * the whole row in one small scroll. Here the crossing starts as soon as all
   * five cards are on screen and is spread over a short stretch of scrolling,
   * with a brief pause after each dot, so it is across while the section's
   * title is still in view.
   * Only depths[] changes: for each sample, how far the reader must have
   * scrolled (as the page's 72% line) before the line may reach it.
   */
  function slowCrossing(samples: Point[], service: Point[], cardsBottom: number) {
    if (Math.abs(service[4].y - service[0].y) > 140) return; // stacked (narrow screens): already paced by scrolling
    const at = [0, 1, 2, 3, 4].map((i) => lengths.get(wrap.querySelector<HTMLElement>(`[data-node="service-${i}"]`)!) ?? 0);
    const from = Math.max(0, at[0] - 160);
    const to = Math.min(total, at[4] + 40);
    if (to <= from) return;
    const vh = window.innerHeight;
    // All five cards are in view when the screen's bottom edge has passed them;
    // the 72% line is then 28% of the screen higher. Never later than the dots' own height.
    const start = Math.min(service[0].y, cardsBottom + 16 - vh * 0.28);
    const stretch = vh * 0.2; // scrolling the whole crossing takes
    const pause = 8; // scrolling held at each dot
    const rate = Math.max(0, stretch - pause * 5) / (to - from);
    let reached = -Infinity;
    depths = samples.map((p, i) => {
      const s = i * STEP;
      // The run down to the row may finish early, so the crossing can begin at `start`.
      let need = Math.max(reached, s <= to ? Math.min(p.y, start) : p.y);
      if (s > from && s <= to) need = Math.max(need, reached + rate * STEP);
      if (at.some((dot) => dot + STEP === s)) need += pause;
      reached = need;
      return need;
    });
  }

  /** The fourth side of the cycle (back to Definition), arrowheads and the pulse. */
  function buildLoop(c: Point[]) {
    loop.replaceChildren();
    const add = (tag: string, attrs: Record<string, string>) => {
      const el = document.createElementNS(SVG, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      loop.append(el);
      return el;
    };
    const arrow = (from: Point, to: Point) => {
      const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
      add('path', {
        class: 'cn-loop-arrow',
        d: 'M-5 -6L3 0L-5 6',
        transform: `translate(${(from.x + to.x) / 2} ${(from.y + to.y) / 2}) rotate(${angle})`,
      });
    };
    if (Math.abs(c[0].y - c[2].y) < 4 && c[3].y > c[0].y + 20) {
      // Three in a row, the fourth below the middle: the way back swings down
      // through it in a round bowl. The light keeps going round.
      const drop = c[3].y - c[0].y;
      const swing = (from: Point, to: Point, down: boolean) =>
        down
          ? `C${from.x} ${from.y + drop * 0.62} ${to.x + (from.x - to.x) * 0.52} ${to.y} ${to.x} ${to.y}`
          : `C${from.x + (to.x - from.x) * 0.48} ${from.y} ${to.x} ${to.y + drop * 0.62} ${to.x} ${to.y}`;
      const halves = [`M${c[2].x} ${c[2].y}${swing(c[2], c[3], true)}`, `M${c[3].x} ${c[3].y}${swing(c[3], c[0], false)}`];
      [0, 1].forEach((i) => arrow(c[i], c[i + 1]));
      for (const d of halves) {
        const half = add('path', { class: 'cn-loop-back', d }) as SVGPathElement;
        const len = half.getTotalLength();
        arrow(half.getPointAtLength(len * 0.5 - 2), half.getPointAtLength(len * 0.5 + 2));
      }
      add('path', {
        class: 'cn-loop-pulse',
        d: `M${c[0].x} ${c[0].y}L${c[2].x} ${c[2].y}${swing(c[2], c[3], true)}${swing(c[3], c[0], false)}`,
        pathLength: '100',
      });
      return;
    }
    add('path', { class: 'cn-loop-back', d: `M${c[3].x} ${c[3].y}L${c[0].x} ${c[0].y}` });
    c.forEach((from, i) => arrow(from, c[(i + 1) % 4]));
    add('path', { class: 'cn-loop-pulse', d: `M${c.map((p) => `${p.x} ${p.y}`).join('L')}Z`, pathLength: '100' });
  }

  /** How much of the line the current scroll position calls for. */
  function aim() {
    if (!animate) {
      goal = total;
      return;
    }
    const limit = window.scrollY + window.innerHeight * 0.72 - origin;
    const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 4;
    let lo = 0;
    let hi = depths.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (depths[mid] <= limit) lo = mid + 1;
      else hi = mid;
    }
    goal = atEnd ? total : Math.min(total, lo * STEP);
  }

  function paint() {
    path.style.strokeDasharray = animate ? `${drawn} ${total + 1}` : 'none';
    let current: HTMLElement | null = null;
    let currentAt = -1;
    nodes.forEach((node) => {
      const at = lengths.get(node) ?? 0;
      const lit = !animate || drawn >= at - 8;
      node.classList.toggle('is-lit', lit);
      if (lit && at > currentAt) [current, currentAt] = [node, at];
    });
    // Only one node glows: the furthest one the line has reached.
    nodes.forEach((node) => node.classList.toggle('is-current', node === current));
    loop.classList.toggle('is-lit', !animate || nodes.some((n) => n.dataset.node === 'cycle-3' && n.classList.contains('is-lit')));
  }

  return {
    build,
    /** false: whole line shown, nothing moves. */
    setAnimated(on: boolean) {
      animate = on;
      drawn = on ? 0 : total;
    },
    /** Called once per animation frame: the line eases towards its goal. */
    step(dt: number) {
      clip();
      aim();
      if (Math.abs(goal - drawn) < 0.5) return;
      const ease = drawn + (goal - drawn) * Math.min(1, dt * 7);
      // Never trail far behind a fast scroll.
      drawn = Math.max(ease, goal - 900);
      paint();
    },
  };
}
