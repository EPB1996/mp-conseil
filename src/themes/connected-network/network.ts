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
  let getAnchors: (() => { x: number; y: number; r: number }[]) | null = null;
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
      const centre = window.scrollY + height * 0.5;
      const passed = tops.filter((y) => y <= centre).length;
      from = rightSet(passed, passed === tops.length);
      if (passed < tops.length) {
        const span = height * 0.55;
        const t = Math.min(1, Math.max(0, (centre - (tops[passed] - span)) / span));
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

    // Anchors (the portrait rings) are nodes too: each links to the nodes within
    // reach on its own side, by the same distance rule, from the ring's edge.
    if (layout === WIDE && getAnchors) {
      const span = width * 0.3;
      for (const anchor of getAnchors()) {
        if (anchor.y < -anchor.r - span || anchor.y > height + anchor.r + span) continue;
        const left = anchor.x < width / 2;
        points.forEach((p, i) => {
          if (layout.nodes[i].depth === 0 || p.x < anchor.x !== left) return;
          // Not downwards: the name and text sit under the ring.
          if (p.y > anchor.y + anchor.r * 0.55) return;
          const d = Math.hypot(p.x - anchor.x, p.y - anchor.y);
          const gap = d - anchor.r;
          if (gap <= 0 || gap >= span) return;
          ctx.globalAlpha = Math.min(1, (1 - gap / span) * 2.2) * 0.85 * dim;
          ctx.strokeStyle = colour.line;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(anchor.x + ((p.x - anchor.x) / d) * anchor.r, anchor.y + ((p.y - anchor.y) / d) * anchor.r);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        });
      }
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
    /** Large nodes that live in the page (viewport position and radius); the network links to them. */
    setAnchors: (anchors: () => { x: number; y: number; r: number }[]) => void (getAnchors = anchors),
    /** Run something else in the same animation frame (dt in seconds). */
    onFrame: (hook: (dt: number) => void) => void hooks.push(hook),
  };
}
