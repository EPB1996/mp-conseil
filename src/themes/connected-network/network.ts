// Canvas network behind the page. Self-contained: it knows nothing about the
// page except a "frame" element (where the opening composition sits).
//
//   layout    network-data.ts: hand-composed nodes for a wide and a narrow frame,
//             plus an "ambient" layout in viewport fractions
//   morph     mix 0 = composition inside the frame, mix 1 = ambient layout;
//             mix follows how far the frame has scrolled out of view.
//             (A further layout, e.g. mountain ridges, is one more target.)
//   drift     slow sine movement per node, amplitude by depth and motion level
//   energy    scrolling adds energy (faster, slightly wider drift), then decays
//   links     drawn when two nodes are within reach, alpha falls with distance
//   colours   read from CSS tokens; call refreshColours() after they change
//   loop      one requestAnimationFrame; 30 fps when calm; stops when the tab
//             is hidden or motion is off
import { WIDE, NARROW, ambient, seeded, type Layout } from './network-data';

export type Motion = 'off' | 'subtle' | 'full';

interface Ring {
  x: number;
  y: number;
  r: number;
}
/** The closing block, in viewport coordinates: two rings, the mark between bond and end point. */
export interface Closing {
  rings: [Ring, Ring];
  mark: { top: number; bottom: number };
  end: { x: number; y: number };
  /** Called every frame: has the lead reached the end point? */
  arrived: (on: boolean) => void;
}

const MAX_DPR = 2;
const SPRITE = 128;

export function createNetwork(canvas: HTMLCanvasElement, frame: HTMLElement) {
  const ctx = canvas.getContext('2d')!;
  const colour = { accent: '#68b7d9', glow: '#9cf0fc', line: '#3d6488', far: '#3d6488' };
  const sprites: Record<'soft' | 'halo', HTMLCanvasElement> = { soft: document.createElement('canvas'), halo: document.createElement('canvas') };
  const hooks: ((dt: number) => void)[] = [];

  let width = 0;
  let height = 0;
  let layout: Layout = WIDE;
  let edges = ambient(WIDE.nodes.length);
  let motion: Motion = 'full';
  let raf = 0;
  let last = 0;
  let clock = 0;
  let energy = 0;
  let lastScroll = window.scrollY;
  let skip = false;
  let getSections: (() => number[]) | null = null;
  let getClosing: (() => Closing | null) | null = null;
  /** Per ring: the network nodes that stay with it (indices), chosen once per layout. */
  let tied: number[][] | null = null;
  // Where the tied nodes sit around their ring, in ring radii: different
  // lengths on each side, all clear of the name and text under the ring.
  const AROUND = [
    [
      { x: -1.75, y: -1.15 },
      { x: -3.2, y: 0.05 },
      { x: -2.3, y: 1.4 },
    ],
    [
      { x: 2.45, y: -1.3 },
      { x: 1.8, y: 0.35 },
      { x: 3.3, y: 1.05 },
    ],
  ];

  /** Arrangements of the ambient nodes, one per section passed (index 0: the first one). */
  const rightSets: { x: number; y: number }[][] = [];

  /**
   * The ambient nodes for section `k`. Each side takes new rows, so it visibly
   * rearranges. The right side reaches further into the page (titles sit on
   * the left); the left side stays close to its edge.
   */
  function rightSet(k: number, last = false) {
    if (k === 0) return edges;
    if (!rightSets[k]) {
      const rand = seeded(100 + k * 17);
      const shuffle = (left: boolean) => {
        const own = edges.map((_, i) => i).filter((i) => edges[i].x < 0.5 === left);
        const order = own.map((_, n) => n).sort(() => rand() - 0.5);
        return new Map(own.map((i, n) => [i, order[n] / own.length]));
      };
      const rows = new Map([...shuffle(true), ...shuffle(false)]);
      rightSets[k] = edges.map((e, i) => {
        const y = (rows.get(i) ?? 0) + rand() * 0.11;
        // The last section holds the two portraits in the middle: both sides come
        // in towards them, close enough to link up, clear of their texts.
        const reach = last ? 0.04 + rand() * 0.2 : 0.03 + rand() * 0.27;
        const left = last ? 0.04 + rand() * 0.17 : 0.02 + rand() * 0.13;
        return e.x < 0.5 ? { x: left, y } : { x: 1 - reach, y };
      });
    }
    return rightSets[k];
  }

  /** A radial gradient tinted with any CSS colour, drawn once and reused. */
  function paintSprite(target: HTMLCanvasElement, tint: string, mid: number) {
    target.width = target.height = SPRITE;
    const c = target.getContext('2d')!;
    const half = SPRITE / 2;
    const g = c.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(mid, 'rgba(0,0,0,0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, SPRITE, SPRITE);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = tint;
    c.fillRect(0, 0, SPRITE, SPRITE);
  }

  function refreshColours() {
    const css = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    colour.accent = read('--accent', colour.accent);
    colour.glow = read('--glow', colour.glow);
    colour.line = read('--line-strong', colour.line);
    colour.far = read('--line', colour.far);
    paintSprite(sprites.soft, colour.far, 0.6);
    paintSprite(sprites.halo, colour.glow, 0.25);
  }

  function resize() {
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // By shape, not width: CSS decides which box the frame is.
    const next = frame.clientHeight < frame.clientWidth * 0.7 ? NARROW : WIDE;
    if (next !== layout) {
      layout = next;
      edges = ambient(layout.nodes.length);
      rightSets.length = 0;
      tied = null;
    }
  }

  function draw() {
    const rect = frame.getBoundingClientRect();
    // On arrival the opening section is still below the screen: the composition
    // waits where that section will bring it (right of the logo on wide screens,
    // under it on narrow ones) and joins the page when the section gets there.
    const rest = layout === WIDE ? (height - rect.height) / 2 : height * 0.56;
    const top = Math.min(rect.top, rest);
    // Two steps. From the first scroll until the opening section has arrived,
    // the composition only loosens where it is, on the right. Right after that
    // it opens up to the edges, complete a little after the section has left
    // the top of the screen.
    const docTop = rect.top + window.scrollY;
    const settled = Math.max(1, docTop - rest); // scroll position at which the section has arrived
    const end = docTop - height * 0.1 + rect.height * 1.2;
    const loose = Math.min(1, window.scrollY / settled);
    const raw = Math.min(1, Math.max(0, (window.scrollY - settled * 0.92) / Math.max(1, end - settled * 0.92)));
    const mix = Math.pow(raw, 1.3);
    const amount = motion === 'subtle' ? 0.5 : 1;

    // Wide screens: both sides rearrange from section to section. The
    // change happens in the last stretch before a section's top reaches the
    // middle of the screen, and depends on the scroll position only.
    let from = edges;
    let to = edges;
    let blend = 0;
    if (layout === WIDE && getSections) {
      const tops = getSections();
      // The last change waits: both sides hold through the Approach section and
      // only rearrange once the closing block is well on screen.
      const line = (k: number) => window.scrollY + height * (k === tops.length - 1 ? 0.32 : 0.5);
      const passed = tops.filter((y, k) => y <= line(k)).length;
      from = rightSet(passed, passed === tops.length);
      if (passed < tops.length) {
        const span = height * (passed === tops.length - 1 ? 0.42 : 0.55);
        const t = Math.min(1, Math.max(0, (line(passed) - (tops[passed] - span)) / span));
        blend = t * t * (3 - 2 * t);
        to = rightSet(passed + 1, passed + 1 === tops.length);
      } else {
        to = from;
      }
    }

    const points = layout.nodes.map((node, i) => {
      const ex = from[i].x + (to[i].x - from[i].x) * blend;
      const ey = from[i].y + (to[i].y - from[i].y) * blend;
      const lag = [0.3, 0.14, 0][node.depth]; // far nodes scroll more slowly
      // Loosening: every node a little further from the composition's centre.
      const grow = 1 + 0.3 * loose * loose * (3 - 2 * loose);
      const fx = rect.left + (0.5 + (node.x - 0.5) * grow) * rect.width;
      const fy = top + (0.5 + (node.y - 0.5) * grow) * rect.height + Math.max(0, -rect.top) * lag;
      const reach = (8 + node.depth * 4) * amount * (1 + energy * 0.8);
      const t = clock * (0.16 + (i % 5) * 0.021);
      return {
        x: fx + (ex * width - fx) * mix + Math.sin(t + i * 2.4) * reach,
        y: fy + (ey * height - fy) * mix + Math.cos(t * 0.83 + i * 1.7) * reach,
      };
    });

    // The closing block: three nodes on each side leave the ambient layout and
    // stay with their portrait ring, so the rings are part of the network and
    // their links neither swing nor fade while the page scrolls.
    const closing = layout === WIDE && getClosing ? getClosing() : null;
    let near = 0;
    if (closing) {
      if (!tied) {
        const pick = (left: boolean) =>
          layout.nodes.map((_, i) => i).filter((i) => layout.nodes[i].depth > 0 && edges[i].x < 0.5 === left).slice(0, 3);
        tied = [pick(true), pick(false)];
      }
      const t = Math.min(1, Math.max(0, (height * 0.98 - closing.rings[0].y) / (height * 0.36)));
      near = t * t * (3 - 2 * t);
      closing.rings.forEach((ring, side) => {
        tied![side].forEach((i, k) => {
          // They keep drifting, each at its own pace, so the bond stays alive.
          const sway = 12 * amount;
          const tx = ring.x + AROUND[side][k].x * ring.r + Math.sin(clock * (0.34 + k * 0.07) + i * 2.1) * sway;
          const ty = ring.y + AROUND[side][k].y * ring.r + Math.cos(clock * (0.29 + k * 0.05) + i * 1.3) * sway;
          points[i].x += (tx - points[i].x) * near;
          points[i].y += (ty - points[i].y) * near;
        });
      });
    }

    ctx.clearRect(0, 0, width, height);
    // Quiet behind the content; a little dimmer on arrival, beside the logo.
    const arrived = parseFloat(document.documentElement.style.getPropertyValue('--intro'));
    const dim = (1 - mix * 0.62) * (0.6 + 0.4 * (Number.isFinite(arrived) ? arrived : 1));
    const size = Math.min(1.35, Math.max(1, rect.width / 440)); // node size follows the frame
    const reach = layout.reach * (rect.width + (width - rect.width) * mix * 0.5) * 1.06;

    // Links, by distance.
    ctx.lineCap = 'round';
    for (let a = 0; a < points.length; a++) {
      for (let b = a + 1; b < points.length; b++) {
        const na = layout.nodes[a];
        const nb = layout.nodes[b];
        if (Math.abs(na.depth - nb.depth) > 1) continue;
        const d = Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y);
        if (d >= reach) continue;
        const far = na.depth === 0 || nb.depth === 0;
        ctx.globalAlpha = Math.min(1, (1 - d / reach) * 2.2) * (far ? 0.22 : 0.85) * dim;
        ctx.strokeStyle = far ? colour.far : na.depth + nb.depth >= 3 ? colour.accent : colour.line;
        ctx.lineWidth = far ? 7 : 1.4;
        ctx.beginPath();
        ctx.moveTo(points[a].x, points[a].y);
        ctx.lineTo(points[b].x, points[b].y);
        ctx.stroke();
      }
    }

    if (closing && tied && near > 0) {
      const [a, b] = closing.rings;
      // Each ring to its own nodes, from the ring's edge.
      ctx.strokeStyle = colour.line;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.8 * near;
      closing.rings.forEach((ring, side) => {
        for (const i of tied![side]) {
          const p = points[i];
          const d = Math.hypot(p.x - ring.x, p.y - ring.y) || 1;
          if (d <= ring.r) continue;
          ctx.beginPath();
          ctx.moveTo(ring.x + ((p.x - ring.x) / d) * ring.r, ring.y + ((p.y - ring.y) / d) * ring.r);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      });

      // The bond between the two: a strong line with a soft glow under it.
      const mid = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      const bond = (w: number, alpha: number, tint: string) => {
        ctx.strokeStyle = tint;
        ctx.lineWidth = w;
        ctx.globalAlpha = alpha * near;
        ctx.beginPath();
        ctx.moveTo(a.x + a.r, a.y);
        ctx.lineTo(b.x - b.r, b.y);
        ctx.stroke();
      };
      bond(10, 0.14, colour.glow);
      bond(2.6, 0.95, colour.accent);

      // The lead: from the middle of the bond down to the mark, and from the
      // mark on to the end point above the buttons. It grows with the scroll.
      const stops = [y, closing.mark.top - 14, closing.mark.bottom + 12, closing.end.y - 10];
      const first = Math.max(0, stops[1] - stops[0]);
      const second = Math.max(0, stops[3] - stops[2]);
      // Quick: it starts as the end point comes into view and has arrived a few
      // scrolls later, while both portraits are still on screen.
      const grown = Math.min(1, Math.max(0, (height * 1.08 - closing.end.y) / (height * 0.17))) * (first + second);
      ctx.strokeStyle = colour.accent;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.9 * near;
      ctx.beginPath();
      ctx.moveTo(mid, stops[0]);
      ctx.lineTo(mid, stops[0] + Math.min(first, grown));
      if (grown > first) {
        ctx.moveTo(mid, stops[2]);
        ctx.lineTo(mid, stops[2] + (grown - first));
      }
      ctx.stroke();
      // The junction on the bond.
      ctx.fillStyle = colour.glow;
      ctx.globalAlpha = near;
      ctx.beginPath();
      ctx.arc(mid, y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      const done = grown >= first + second - 0.5;
      closing.arrived(done);
      // Once the way is open, a small light travels it from each portrait.
      if (done && motion !== 'off') {
        const half = mid - (a.x + a.r);
        const whole = half + first + second;
        // One at a time, from the two portraits in turn.
        [Math.floor(clock * 0.13) % 2].forEach((side) => {
          const at = ((clock * 0.13) % 1) * whole;
          let px = mid;
          let py = y;
          if (at < half) px = side === 0 ? a.x + a.r + at : b.x - b.r - at;
          else if (at < half + first) py = stops[0] + (at - half);
          else py = stops[2] + (at - half - first);
          ctx.globalAlpha = 0.9;
          ctx.drawImage(sprites.halo, px - 11, py - 11, 22, 22);
        });
        // Smaller lights answer: back up from the end point to each portrait, and
        // from each portrait out along its links into the rest of the network.
        const spark = (x: number, y: number, size: number, alpha: number) => {
          ctx.globalAlpha = alpha;
          ctx.drawImage(sprites.halo, x - size / 2, y - size / 2, size, size);
        };
        [(Math.floor(clock * 0.09 + 0.5) + 1) % 2].forEach((side) => {
          const at = (1 - ((clock * 0.09 + 0.5) % 1)) * whole;
          let px = mid;
          let py = y;
          if (at < half) px = side === 0 ? a.x + a.r + at : b.x - b.r - at;
          else if (at < half + first) py = stops[0] + (at - half);
          else py = stops[2] + (at - half - first);
          spark(px, py, 12, 0.75);
        });
        closing.rings.forEach((ring, side) => {
          tied![side].forEach((i, k) => {
            const p = points[i];
            const d = Math.hypot(p.x - ring.x, p.y - ring.y) || 1;
            // Onwards from the tied node to the nearest other node on its side.
            let next = -1;
            let best = Infinity;
            points.forEach((q, j) => {
              if (j === i || layout.nodes[j].depth === 0 || tied![side].includes(j) || q.x < width / 2 !== (side === 0)) return;
              const dq = Math.hypot(q.x - p.x, q.y - p.y);
              if (dq < best) [best, next] = [dq, j];
            });
            const leg = d - ring.r;
            const far = next >= 0 && best < reach ? best : 0;
            // Two links carry light outwards; the middle one brings it back in
            // from the network to the portrait.
            const phase = (clock * (0.1 + k * 0.013) + k * 0.31 + side * 0.17) % 1;
            const t = (k === 1 ? 1 - phase : phase) * (leg + far);
            if (t < leg) {
              const f = (ring.r + t) / d;
              spark(ring.x + (p.x - ring.x) * f, ring.y + (p.y - ring.y) * f, 10, 0.7);
            } else {
              const q = points[next];
              const f = (t - leg) / far;
              spark(p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f, 8, 0.55 * (1 - f * 0.6));
            }
          });
        });
      }
    } else if (getClosing && layout !== WIDE) {
      getClosing()?.arrived(true);
    }

    // Tapered beams: wide at the bright node, ending in a point.
    const hub = layout.nodes.findIndex((node) => node.bright);
    ctx.fillStyle = colour.accent;
    ctx.globalAlpha = 0.28 * dim * (1 - mix);
    for (const i of layout.beams) {
      const from = points[hub];
      const to = points[i];
      const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
      const ox = (-(to.y - from.y) / len) * 4;
      const oy = ((to.x - from.x) / len) * 4;
      ctx.beginPath();
      ctx.moveTo(from.x + ox, from.y + oy);
      ctx.lineTo(to.x, to.y);
      ctx.lineTo(from.x - ox, from.y - oy);
      ctx.fill();
    }

    layout.nodes.forEach((node, i) => {
      const { x, y } = points[i];
      if (node.depth === 0) {
        ctx.globalAlpha = 0.42 * dim;
        const r = node.r * 1.4 * size;
        ctx.drawImage(sprites.soft, x - r, y - r, r * 2, r * 2);
        return;
      }
      if (node.bright) {
        ctx.globalAlpha = 0.65 * dim * (1 - mix);
        ctx.drawImage(sprites.halo, x - 36 * size, y - 36 * size, 72 * size, 72 * size);
      }
      ctx.globalAlpha = (node.depth === 2 ? 1 : 0.7) * dim;
      ctx.fillStyle = node.bright ? colour.glow : colour.accent;
      ctx.beginPath();
      ctx.arc(x, y, node.r * size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    const scrolled = Math.abs(window.scrollY - lastScroll);
    lastScroll = window.scrollY;
    energy = Math.min(1, energy * Math.exp(-dt * 1.8) + scrolled / 600);
    clock += dt * (motion === 'subtle' ? 0.55 : 1) * (1 + energy * 3);
    hooks.forEach((hook) => hook(dt));
    // Calm drift does not need every frame.
    skip = energy < 0.03 && !skip;
    if (!skip) draw();
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function start() {
    if (raf || motion === 'off' || document.hidden) return;
    last = 0;
    lastScroll = window.scrollY;
    raf = requestAnimationFrame(tick);
  }

  function setMotion(next: Motion) {
    motion = next;
    stop();
    if (motion !== 'off') {
      resize();
      draw();
      start();
    }
  }

  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  window.addEventListener('resize', () => {
    if (motion === 'off') return;
    resize();
    draw();
  });
  refreshColours();

  return {
    setMotion,
    refreshColours,
    /** Document y of each section's top, in page order (wide screens: the right side rearranges at each). */
    setSections: (sections: () => number[]) => void (getSections = sections),
    /** The closing block's rings, mark and end point; the network bonds and leads through them. */
    setClosing: (closing: () => Closing | null) => void (getClosing = closing),
    /** Run something else in the same animation frame (dt in seconds). */
    onFrame: (hook: (dt: number) => void) => void hooks.push(hook),
  };
}
