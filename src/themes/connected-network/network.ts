// Canvas network behind the page. Self-contained: it knows nothing about the
// page except a "frame" element (where the opening composition sits).
//
//   layout    network-data.ts: hand-composed nodes for a wide and a narrow frame,
//             plus an "ambient" layout in viewport fractions
//   morph     mix 0 = composition inside the frame, mix 1 = ambient layout;
//             mix follows how far the frame has scrolled out of view.
//             (A further layout, e.g. mountain ridges, is one more target.)
//   gather    wide screens only: as the closing block scrolls in, the nodes
//             leave the edges and form a loose ring around it (gatherRing)
//   drift     slow sine movement per node, amplitude by depth and motion level
//   energy    scrolling adds energy (faster, slightly wider drift), then decays
//   links     drawn when two nodes are within reach, alpha falls with distance
//   follow    wide screens only: the nodes nearest the given point (the end of
//             the page's line) lean towards it and are linked to it
//   colours   read from CSS tokens; call refreshColours() after they change
//   loop      one requestAnimationFrame; 30 fps when calm; stops when the tab
//             is hidden or motion is off
import { WIDE, NARROW, ambient, gatherRing, type Layout } from './network-data';

export type Motion = 'off' | 'subtle' | 'full';

const MAX_DPR = 2;
const SPRITE = 128;

export function createNetwork(canvas: HTMLCanvasElement, frame: HTMLElement, gatherAround: HTMLElement[] = []) {
  const ctx = canvas.getContext('2d')!;
  const colour = { accent: '#68b7d9', glow: '#9cf0fc', line: '#3d6488', far: '#3d6488' };
  const sprites: Record<'soft' | 'halo', HTMLCanvasElement> = { soft: document.createElement('canvas'), halo: document.createElement('canvas') };
  const hooks: ((dt: number) => void)[] = [];

  let width = 0;
  let height = 0;
  let layout: Layout = WIDE;
  let edges = ambient(WIDE.nodes.length);
  let ring = gatherRing(WIDE.nodes);
  let motion: Motion = 'full';
  let raf = 0;
  let last = 0;
  let clock = 0;
  let energy = 0;
  let lastScroll = window.scrollY;
  let skip = false;
  let anchor: (() => { x: number; y: number } | null) | null = null;
  /** Per node: how far it currently leans towards the anchor (eased, in pixels). */
  let lean: { x: number; y: number }[] = [];
  let frameDt = 0.016;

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
      ring = gatherRing(layout.nodes);
    }
  }

  function draw() {
    const rect = frame.getBoundingClientRect();
    const raw = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height * 0.9)));
    const mix = raw * raw * (3 - 2 * raw); // smoothstep
    const amount = motion === 'subtle' ? 0.5 : 1;

    // The closing block: one box around the given elements, in viewport pixels.
    let gather = 0;
    let gx = 0;
    let gy = 0;
    let grx = 0;
    let gry = 0;
    if (layout === WIDE && gatherAround.length) {
      const boxes = gatherAround.map((el) => el.getBoundingClientRect());
      const left = Math.min(...boxes.map((b) => b.left));
      const right = Math.max(...boxes.map((b) => b.right));
      const top = Math.min(...boxes.map((b) => b.top));
      const bottom = Math.max(...boxes.map((b) => b.bottom));
      // 0 while the block is still below the screen, 1 once its top has risen a little over half way.
      const g = Math.min(1, Math.max(0, (height - top) / (height * 0.55)));
      gather = g * g * (3 - 2 * g);
      gx = (left + right) / 2;
      gy = (top + bottom) / 2;
      grx = Math.min((right - left) / 2 + 150, width / 2 - 40);
      gry = (bottom - top) / 2 + 70;
    }

    const points = layout.nodes.map((node, i) => {
      const lag = [0.3, 0.14, 0][node.depth]; // far nodes scroll more slowly
      const fx = rect.left + node.x * rect.width;
      const fy = rect.top + node.y * rect.height + Math.max(0, -rect.top) * lag;
      const reach = (8 + node.depth * 4) * amount * (1 + energy * 0.8);
      const t = clock * (0.16 + (i % 5) * 0.021);
      const ax = fx + (edges[i].x * width - fx) * mix;
      const ay = fy + (edges[i].y * height - fy) * mix;
      const rx = gx + ring[i].x * grx;
      const ry = gy + ring[i].y * gry;
      return {
        x: ax + (rx - ax) * gather + Math.sin(t + i * 2.4) * reach,
        y: ay + (ry - ay) * gather + Math.cos(t * 0.83 + i * 1.7) * reach,
      };
    });

    // The end of the page's line: nearby nodes lean towards it, keeping a little distance.
    const head = layout === WIDE && anchor ? anchor() : null;
    const pullRange = Math.min(width, height) * 0.75;
    const follow = mix * (1 - gather * 0.6); // not in the opening composition, gentler in the closing ring
    if (lean.length !== points.length) lean = points.map(() => ({ x: 0, y: 0 }));
    const ease = Math.min(1, frameDt * 2.2);
    points.forEach((p, i) => {
      let tx = 0;
      let ty = 0;
      if (head && follow > 0) {
        const dx = head.x - p.x;
        const dy = head.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const keep = 90 + layout.nodes[i].depth * 30 + (i % 3) * 34; // rest distance from the line's end
        const near = Math.max(0, 1 - d / pullRange);
        const pull = near * near * 0.62 * follow * Math.max(0, d - keep);
        tx = (dx / d) * pull;
        ty = (dy / d) * pull;
      }
      lean[i].x += (tx - lean[i].x) * ease;
      lean[i].y += (ty - lean[i].y) * ease;
      p.x += lean[i].x;
      p.y += lean[i].y;
    });

    ctx.clearRect(0, 0, width, height);
    const dim = 1 - mix * 0.62 + gather * 0.5; // quiet behind the content, awake again around the closing block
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

    // Links from the end of the line to the nodes around it.
    if (head && follow > 0) {
      const span = reach * 0.9;
      ctx.strokeStyle = colour.accent;
      ctx.lineWidth = 1.2;
      points.forEach((p, i) => {
        if (layout.nodes[i].depth === 0) return;
        const d = Math.hypot(p.x - head.x, p.y - head.y);
        if (d >= span) return;
        ctx.globalAlpha = Math.min(1, (1 - d / span) * 1.8) * 0.7 * follow;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      });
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
        ctx.globalAlpha = 0.65 * dim * Math.max(1 - mix, gather);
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
    frameDt = dt;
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
    /** A point in viewport pixels the network leans towards and links to (null: none). */
    follow: (point: () => { x: number; y: number } | null) => void (anchor = point),
    /** Run something else in the same animation frame (dt in seconds). */
    onFrame: (hook: (dt: number) => void) => void hooks.push(hook),
  };
}
