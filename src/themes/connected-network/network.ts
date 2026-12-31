// Canvas network behind the page. Self-contained: it knows nothing about the
// page except a "frame" element (where the opening composition sits).
//
//   layout    network-data.ts: hand-composed nodes for a wide and a narrow frame,
//             plus an "ambient" layout in viewport fractions
//   morph     mix 0 = composition inside the frame, mix 1 = ambient layout;
//             mix follows how far the frame has scrolled out of view.
//             (A further layout, e.g. mountain ridges, is one more target.)
//   rails     wide screens: the page's line runs down the screen edges through
//             this network. For each run given by setRails() the canvas draws a
//             line from node to node on that side, a short bright droplet at
//             its moving end, and holds that side's nodes still. The other
//             side may drift a little.
import { WIDE, NARROW, ambient, type Layout } from './network-data';
import type { RailNow } from './thread';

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
  let getRails: (() => RailNow[]) | null = null;
  let getMargin: (() => number) | null = null;
  /** 0: the left side is held still, 1: the right side is (eased). */
  let rightHeld = 0;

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
    }
  }

  function draw() {
    const rect = frame.getBoundingClientRect();
    const raw = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height * 0.9)));
    const mix = raw * raw * (3 - 2 * raw); // smoothstep
    const amount = motion === 'subtle' ? 0.5 : 1;

    const rails = layout === WIDE && getRails ? getRails() : [];
    // The side the line is on now: its nodes hold still, the other side is released.
    const active = rails.length ? rails[rails.length - 1] : null;
    rightHeld += ((active && !active.left ? 1 : 0) - rightHeld) * 0.06;
    // Wide screens: the ambient nodes sit in the free strip beside the content.
    const margin = layout === WIDE && getMargin ? Math.max(70, getMargin()) : 0;
    const edgeX = (x: number) => {
      if (!margin) return x * width;
      const t = Math.min(1, Math.max(0, ((x < 0.5 ? x : 1 - x) - 0.02) / 0.2));
      const inset = 14 + t * (margin - 28);
      return x < 0.5 ? inset : width - inset;
    };

    const points = layout.nodes.map((node, i) => {
      const lag = [0.3, 0.14, 0][node.depth]; // far nodes scroll more slowly
      const fx = rect.left + node.x * rect.width;
      const fy = rect.top + node.y * rect.height + Math.max(0, -rect.top) * lag;
      const ex = edgeX(edges[i].x);
      // Drift belongs to the opening. Behind the content only the released side moves, gently.
      const released = margin ? (edges[i].x < 0.5 ? rightHeld : 1 - rightHeld) * 0.45 : 0;
      const reach = (8 + node.depth * 4) * amount * ((1 + energy * 0.8) * (1 - mix) + released * mix);
      const t = clock * (0.16 + (i % 5) * 0.021);
      return {
        x: fx + (ex - fx) * mix + Math.sin(t + i * 2.4) * reach,
        y: fy + (edges[i].y * height - fy) * mix + Math.cos(t * 0.83 + i * 1.7) * reach,
      };
    });

    // The line's edge runs: from node to node on that side, down to where the line has got to.
    const soft = (v: number) => {
      const c = Math.min(1, Math.max(0, v));
      return c * c * (3 - 2 * c);
    };
    const passed = new Set<number>();
    const runs = rails.map((r) => {
      const full = [{ x: r.x, y: r.top }];
      points
        .map((p, i) => ({ p, i }))
        .filter(({ p, i }) => layout.nodes[i].depth > 0 && p.x < width / 2 === r.left && p.y > r.top + 12 && p.y < r.end - 12)
        .sort((m, n) => m.p.y - n.p.y)
        .forEach(({ p, i }) => {
          // Near the ends of the run the line eases back to the edge.
          const w = mix * mix * soft((p.y - r.top) / 90) * soft((r.end - p.y) / 90);
          full.push({ x: r.x + (p.x - r.x) * w, y: p.y });
          if (w > 0.6) passed.add(i);
        });
      full.push({ x: r.x, y: r.end });
      // How far down the line has got: it reaches the end as the end rises to 72% of the screen.
      const reachY = r.f >= 1 ? r.end : r.top + r.f * (Math.min(r.end, height * 0.78) - r.top);
      const line = [full[0]];
      for (let k = 1; k < full.length; k++) {
        const a = full[k - 1];
        const b = full[k];
        if (b.y <= reachY) {
          line.push(b);
          continue;
        }
        const part = (reachY - a.y) / Math.max(1, b.y - a.y);
        if (part > 0) line.push({ x: a.x + (b.x - a.x) * part, y: reachY });
        break;
      }
      return { line, moving: r.f < 1 && r.f > 0 };
    });

    ctx.clearRect(0, 0, width, height);
    const dim = 1 - mix * 0.62; // quiet behind the content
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

    // The line's edge runs, and the droplet at the moving end.
    ctx.lineJoin = 'round';
    for (const { line, moving } of runs) {
      if (line.length < 2) continue;
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = colour.line;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      line.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
      if (!moving) continue;
      // The last stretch of the line, bright.
      let left = Math.min(170, Math.max(90, height * 0.16));
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colour.glow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(line[line.length - 1].x, line[line.length - 1].y);
      for (let k = line.length - 1; k > 0 && left > 0; k--) {
        const a = line[k];
        const b = line[k - 1];
        const len = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        const part = Math.min(1, left / len);
        ctx.lineTo(a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part);
        left -= len;
      }
      ctx.stroke();
      const tip = line[line.length - 1];
      ctx.globalAlpha = 0.5;
      ctx.drawImage(sprites.halo, tip.x - 16, tip.y - 16, 32, 32);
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
      ctx.globalAlpha = passed.has(i) ? 1 : (node.depth === 2 ? 1 : 0.7) * dim;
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
    // Nothing to see behind the opaque arrival sheet.
    if (!skip && document.documentElement.dataset.intro !== 'start') draw();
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
    /** The line's edge runs, read every frame (wide screens). */
    setRails: (rails: () => RailNow[]) => void (getRails = rails),
    /** Width in pixels of the free strip beside the content (wide screens). */
    setMargin: (margin: () => number) => void (getMargin = margin),
    /** Run something else in the same animation frame (dt in seconds). */
    onFrame: (hook: (dt: number) => void) => void hooks.push(hook),
  };
}
