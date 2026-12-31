// The one line that runs from the monogram to the email button.
//
// It is an SVG laid over the page content wrapper (under the text), so it
// scrolls natively with the content. Its route is computed from the positions
// of the HTML dots marked data-node, and it draws itself as the reader goes
// down. Without JavaScript the dots and texts are simply there.
//
// Wide screens, motion on:
//   edge runs     the three vertical runs along the screen edges are NOT in the
//                 SVG. They are reported through rails() and drawn by the
//                 canvas (network.ts) from node to node through the floating
//                 side network. The SVG path has gaps there.
//   section dots  the line slows down near each dot and the dot gives one
//                 small ripple when it arrives.
//   closing ring  nodes round the contact block. They close in as the block
//                 scrolls into view (scroll position only), and the line ends
//                 in one of them.
import { gatherRing, type NetNode } from './network-data';

/** sharp: the line passes through this point exactly (a node), no rounding. */
type Point = { x: number; y: number; sharp?: boolean };

const SVG = 'http://www.w3.org/2000/svg';
const STEP = 6;
const RING = 14;

/** A vertical run along a screen edge, in wrapper coordinates. */
interface Rail {
  x: number;
  y0: number;
  y1: number;
  /** Path length at which the SVG line reaches the top of this run. */
  at: number;
  left: boolean;
}
export interface RailNow {
  x: number;
  /** Viewport y of the run's top and of its end (either may be off screen). */
  top: number;
  end: number;
  /** 0 to 1: how far the line has travelled down this run. */
  f: number;
  left: boolean;
  /** Viewport y the line may not be drawn above (the fixed corner logo), or null. */
  clip: number | null;
  /** The run starts at the fixed logo, so its side network floats while the line comes down it. */
  floating: boolean;
}
/** Scroll positions from which each side network moves with the page (null: it always floats). */
export interface Anchors {
  left: number | null;
  right: number | null;
}
interface RingNode extends Point {
  /** Unit vector away from the centre and how far out the node starts. */
  ox: number;
  oy: number;
  out: number;
  el: SVGCircleElement;
}

/** A polyline with rounded corners. */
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
  const end = wrap.querySelector<HTMLElement>('[data-end]')!;
  const closing = [...wrap.querySelectorAll<HTMLElement>('.cn-contact-card, .cn-contact-actions a')];
  const ringGroup = document.createElementNS(SVG, 'g');
  ringGroup.setAttribute('class', 'cn-ring');
  svg.insertBefore(ringGroup, path);

  let rails: Rail[] = [];
  /** Path lengths of the visible section dots: the line slows down there. */
  let stops: number[] = [];
  let left0 = 0; // viewport x of the wrapper
  let ring: RingNode[] = [];
  let ringLinks: { el: SVGLineElement; a: number; b: number }[] = [];
  let gathered = -1;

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
    const contact = at('contact');
    const button = end.getBoundingClientRect();
    const start = logoPoint(base);
    const rail = start.x;
    const wide = window.matchMedia('(min-width: 64rem)').matches;
    // The cycle is entered and left from its left side, so no label is crossed.
    const above = wrap.querySelector('.cn-cycle')!.getBoundingClientRect().top - base.top - 32;
    const side = wide ? cycle[0].x - 110 : rail;

    const ringEntry = wide ? buildRing(base) : null;

    const dedupe = (points: Point[]) => {
      // Drop repeated points (on narrow screens the side is the rail itself).
      for (let i = points.length - 1; i > 0; i--) {
        if (Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y) < 1) points.splice(i, 1);
      }
      return points;
    };
    const loopIn: Point[] = [{ x: side, y: cycle[0].y }, ...cycle, { x: side, y: cycle[3].y }, { x: side, y: cycle[3].y + 72 }, { x: rail, y: cycle[3].y + 72 }];
    left0 = base.left;
    rails = [];
    let d: string;
    if (ringEntry && animate) {
      // Three pieces; the edge runs between them belong to the canvas.
      const right = base.width - rail;
      const parts = [
        [{ x: rail, y: service[0].y }, ...service, { x: right, y: service[4].y }],
        [{ x: right, y: above }, { x: side, y: above }, ...loopIn],
        [{ x: rail, y: ringEntry.y }, ringEntry],
      ].map((piece) => rounded(dedupe(piece)));
      const measure = (text: string) => {
        path.setAttribute('d', text);
        return path.getTotalLength();
      };
      const first = measure(parts[0]);
      const second = measure(parts[0] + parts[1]);
      rails = [
        { x: rail, y0: start.y, y1: service[0].y, at: 0, left: true },
        { x: right, y0: service[4].y, y1: above, at: first, left: false },
        { x: rail, y0: cycle[3].y + 72, y1: ringEntry.y, at: second, left: true },
      ];
      d = parts.join('');
    } else {
      const points: Point[] = [start, { x: rail, y: service[0].y }, ...service];
      if (wide) {
        const right = base.width - rail;
        points.push({ x: right, y: service[4].y }, { x: right, y: above }, { x: side, y: above });
      }
      points.push(...loopIn);
      if (ringEntry) {
        points.push({ x: rail, y: ringEntry.y }, ringEntry);
      } else {
        points.push(
          { x: rail, y: contact.y - 56 },
          { x: contact.x, y: contact.y - 56 },
          contact,
          { x: button.left + button.width / 2 - base.left, y: button.top - base.top },
        );
      }
      d = rounded(dedupe(points));
    }
    path.setAttribute('d', d);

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
    stops = nodes.filter((node) => node.offsetParent !== null).map((node) => lengths.get(node) ?? 0);
    buildLoop(cycle);
    gathered = -1;
    gather();
    aim();
    if (!animate) drawn = goal;
    clip();
    paint();
  }

  const make = <K extends 'line' | 'circle'>(parent: SVGElement, tag: K, attrs: Record<string, string | number>) => {
    const el = document.createElementNS(SVG, tag) as SVGElementTagNameMap[K];
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    parent.append(el);
    return el;
  };

  /** The ring round the closing block. Returns the node the line ends in. */
  function buildRing(base: DOMRect): Point | null {
    ringGroup.replaceChildren();
    ring = [];
    ringLinks = [];
    if (!closing.length) return null;
    const boxes = closing.map((el) => el.getBoundingClientRect());
    const left = Math.min(...boxes.map((b) => b.left)) - base.left;
    const right = Math.max(...boxes.map((b) => b.right)) - base.left;
    const top = Math.min(...boxes.map((b) => b.top)) - base.top;
    const bottom = Math.max(...boxes.map((b) => b.bottom)) - base.top;
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const rx = Math.min((right - left) / 2 + 150, base.width / 2 - 60);
    const ry = (bottom - top) / 2 + 70;
    const fake: NetNode[] = Array.from({ length: RING }, (_, i) => ({ x: 0, y: 0, depth: ([1, 2, 1, 0, 2, 1, 2] as const)[i % 7], r: 0 }));
    const seats = gatherRing(fake);
    const entry = seats.reduce((best, seat, i) => (seat.x < seats[best].x ? i : best), 0);
    // Links first, so the nodes sit on top of them.
    const order = seats.map((_, i) => i).sort((a, b) => Math.atan2(seats[a].y, seats[a].x) - Math.atan2(seats[b].y, seats[b].x));
    order.forEach((a, k) => {
      ringLinks.push({ el: make(ringGroup, 'line', {}), a, b: order[(k + 1) % RING] });
      if (k % 2 === 0) ringLinks.push({ el: make(ringGroup, 'line', { class: 'thin' }), a, b: order[(k + 2) % RING] });
    });
    ring = seats.map((seat, i) => {
      const len = Math.hypot(seat.x * rx, seat.y * ry) || 1;
      const depth = fake[i].depth;
      return {
        x: cx + seat.x * rx,
        y: cy + seat.y * ry,
        ox: (seat.x * rx) / len,
        oy: (seat.y * ry) / len,
        out: i === entry ? 0 : 220 + (i % 3) * 110,
        el: make(ringGroup, 'circle', { r: i === entry ? 6 : [16, 6, 4][depth], class: i === entry ? 'entry' : depth === 0 ? 'far' : '' }),
      };
    });
    return { x: ring[entry].x, y: ring[entry].y, sharp: true };
  }

  /** The ring closes in as the closing block scrolls into view: scroll position only. */
  function gather() {
    if (!ring.length) return;
    let g = 1;
    if (animate) {
      const top = closing[0].getBoundingClientRect().top;
      const raw = Math.min(1, Math.max(0, (window.innerHeight - top) / (window.innerHeight * 0.6)));
      g = raw * raw * (3 - 2 * raw);
    }
    if (Math.abs(g - gathered) < 0.002) return;
    gathered = g;
    const at = ring.map((n) => ({ x: n.x + n.ox * n.out * (1 - g), y: n.y + n.oy * n.out * (1 - g) }));
    ring.forEach((n, i) => {
      n.el.setAttribute('cx', at[i].x.toFixed(1));
      n.el.setAttribute('cy', at[i].y.toFixed(1));
    });
    ringLinks.forEach(({ el, a, b }) => {
      el.setAttribute('x1', at[a].x.toFixed(1));
      el.setAttribute('y1', at[a].y.toFixed(1));
      el.setAttribute('x2', at[b].x.toFixed(1));
      el.setAttribute('y2', at[b].y.toFixed(1));
    });
    ringGroup.style.opacity = String(0.15 + 0.85 * g);
  }

  /** One small ripple from a section dot, and a soft bump of what it belongs to. */
  function ripple(node: HTMLElement) {
    const holder = node.closest('li');
    [node, holder].forEach((el) => {
      if (!el) return;
      el.classList.remove('is-ripple');
      void (el as HTMLElement).offsetWidth; // restart the animation
      el.classList.add('is-ripple');
    });
  }

  /** The edge runs as they are on screen now, for the canvas. */
  function railsNow(): RailNow[] {
    if (!animate) return [];
    const limit = window.scrollY + window.innerHeight * 0.72 - origin;
    const off = origin - window.scrollY;
    return rails
      .filter((r) => drawn >= r.at - 2)
      .map((r, i) => ({
        x: r.x + left0,
        top: r.y0 + off,
        end: r.y1 + off,
        f: Math.min(1, Math.max(0, (limit - r.y0) / Math.max(1, r.y1 - r.y0))),
        left: r.left,
        clip: r.left ? pinned : null,
        floating: i === 0 && pinned !== null,
      }));
  }

  /**
   * When each side network lets go of the screen and moves with the page:
   * the left one once the line has come down it and turns in to the first
   * section, the right one when the line arrives on that side.
   */
  function anchorsNow(): Anchors {
    if (!animate || rails.length < 2) return { left: null, right: null };
    const hold = origin - window.innerHeight * 0.72;
    return { left: pinned === null ? 0 : rails[0].y1 + hold, right: rails[1].y0 + hold };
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
    add('path', { class: 'cn-loop-back', d: `M${c[3].x} ${c[3].y}L${c[0].x} ${c[0].y}` });
    c.forEach((from, i) => {
      const to = c[(i + 1) % 4];
      const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
      add('path', {
        class: 'cn-loop-arrow',
        d: 'M-5 -6L3 0L-5 6',
        transform: `translate(${(from.x + to.x) / 2} ${(from.y + to.y) / 2}) rotate(${angle})`,
      });
    });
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

  function paint(arriving = false) {
    path.style.strokeDasharray = animate ? `${drawn} ${total + 1}` : 'none';
    let current: HTMLElement | null = null;
    let currentAt = -1;
    const fresh: HTMLElement[] = [];
    nodes.forEach((node) => {
      const at = lengths.get(node) ?? 0;
      const lit = !animate || drawn >= at - 8;
      if (lit && !node.classList.contains('is-lit')) fresh.push(node);
      node.classList.toggle('is-lit', lit);
      if (lit && at > currentAt) [current, currentAt] = [node, at];
    });
    // Only when the line arrives at one dot, not when many appear at once.
    if (arriving && animate && fresh.length === 1) ripple(fresh[0]);
    // Only one node glows: the furthest one the line has reached.
    nodes.forEach((node) => node.classList.toggle('is-current', node === current));
    ringGroup.classList.toggle('is-lit', !animate || drawn >= total - 8);
    loop.classList.toggle('is-lit', !animate || nodes.some((n) => n.dataset.node === 'cycle-3' && n.classList.contains('is-lit')));
  }

  return {
    build,
    /** false: whole line shown, nothing moves. */
    setAnimated(on: boolean) {
      animate = on;
      drawn = on ? 0 : total;
    },
    /** The edge runs as they are on screen now (wide screens, motion on). */
    rails: railsNow,
    anchors: anchorsNow,
    /** Called once per animation frame: the line eases towards its goal. */
    step(dt: number) {
      clip();
      gather();
      aim();
      if (Math.abs(goal - drawn) < 0.5) return;
      let next = drawn + (goal - drawn) * Math.min(1, dt * 7);
      // A little slower on the way into a section dot.
      if (goal > drawn && stops.some((at) => at - drawn < 80 && drawn - at < 24)) next = Math.min(next, drawn + 300 * dt);
      // Never trail far behind a fast scroll.
      drawn = Math.max(next, goal - 900);
      paint(true);
    },
  };
}
