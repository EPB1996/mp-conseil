// Geometry of the mountain scene, computed at build time (no client code).
// Canvas: 1600 x 600, y grows downwards. Each ridge is a hand-placed outline
// (summits, shoulders, saddles); a seeded midpoint displacement then adds rock
// detail, so snow caps and shaded faces can follow exactly the same line.

export type Point = [number, number];

/** Small deterministic random generator, so every build draws the same range. */
function random(seed: number): () => number {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Breaks every segment of `keys` into jagged pieces. `rough` is relative to segment length. */
export function ridge(keys: Point[], seed: number, rough: number, depth = 3): Point[] {
  const next = random(seed);
  let points = keys;
  for (let level = 0; level < depth; level++) {
    const out: Point[] = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      const shift = (next() - 0.5) * Math.hypot(bx - ax, by - ay) * rough;
      out.push([(ax + bx) / 2 + (next() - 0.5) * (bx - ax) * 0.2, (ay + by) / 2 + shift], [bx, by]);
    }
    points = out;
  }
  return points;
}

const fmt = (points: Point[]) => points.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join('L');

/** Part of a ridge between two x positions. */
export const slice = (points: Point[], from: number, to: number) => points.filter(([x]) => x >= from && x <= to);

/** A closed shape from any list of points. */
export const shape = (points: Point[]) => `M${fmt(points)}Z`;

/** A ridge filled down to well below the canvas, so parallax never uncovers an edge. */
export const land = (points: Point[]) => shape([...points, [1640, 760], [-40, 760]]);

/** Snow or shade on one summit: the ridge from `from` to `to`, closed by a hand-drawn lower edge. */
export const face = (points: Point[], from: number, to: number, below: Point[]) =>
  shape([...slice(points, from, to), ...below]);

/** A broad snow cap along the upper edge, with an uneven lower border. */
export function cap(points: Point[], seed: number, thickness: number): string {
  const next = random(seed);
  // Thins out towards both ends, so a cap never stops with a hard edge.
  const taper = (i: number) => Math.min(1, (3 * Math.min(i, points.length - 1 - i)) / points.length);
  const lower = points.map(([x, y], i): Point => [x, y + thickness * taper(i) * (0.25 + next())]).reverse();
  return shape([...points, ...lower]);
}

/** A fringe of small conifers standing on a ridge. */
export function forest(points: Point[], from: number, to: number, seed: number, sparse = 1): string {
  const next = random(seed);
  const at = (x: number) => {
    const i = Math.max(1, points.findIndex(([px]) => px >= x));
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    return ay + ((by - ay) * (x - ax)) / (bx - ax || 1);
  };
  let d = '';
  for (let x = from; x < to; x += (6 + next() * 9) * sparse) {
    const h = 9 + next() * 15;
    const w = h * 0.26;
    const y = at(x) + 6;
    d += shape([[x, y - h], [x + w, y], [x - w, y]]);
  }
  return d;
}

/** One larch: a narrow, slightly irregular tiered triangle. */
export function larch(x: number, y: number, h: number): string {
  const w = h * 0.4;
  const side: Point[] = [
    [0.1, 0.8], [0.3, 0.68], [0.15, 0.65], [0.4, 0.47], [0.22, 0.45], [0.5, 0.2], [0.07, 0.17], [0.07, 0],
  ];
  const right = side.map(([dx, dy]): Point => [x + dx * w, y - dy * h]);
  const left = side.map(([dx, dy]): Point => [x - dx * w * 0.92, y - dy * h * 0.98]).reverse();
  return shape([[x, y - h], ...right, ...left]);
}

/**
 * Outline of a row of side hills: saddles and summits in turn between two fixed ends,
 * so it joins the hand-placed middle. `high` and `low` bound the summits.
 */
export function flank(
  start: Point, end: Point, seed: number,
  { high, low, depth, step }: { high: number; low: number; depth: number; step: number },
): Point[] {
  const next = random(seed);
  const keys: Point[] = [start];
  const count = Math.round((end[0] - start[0]) / step);
  // Unequal widths: broad massifs beside narrow teeth.
  const shares = Array.from({ length: count }, () => 0.72 + next() * 0.8);
  const total = shares.reduce((a, b) => a + b, 0);
  let edge = start[0];
  let from = start[0];
  for (let i = 0; i < count; i++) {
    const left = edge;
    const width = ((end[0] - start[0]) * shares[i]) / total;
    edge += width;
    const x = left + width * (0.38 + next() * 0.24);
    // Slow swell, so summits stand in groups and not in a row of equal teeth.
    const swell = 0.5 + 0.5 * Math.sin(i * 1.25 + seed);
    // Narrow summits stay lower than broad ones.
    const narrow = 0.3 * Math.max(0, 1.1 - shares[i]);
    const y = high + (low - high) * Math.min(1, 0.6 * swell + 0.35 * next() + narrow);
    const to = i === count - 1 ? end[0] : edge;
    const saddle = Math.max(y + depth * 0.35, low + depth * (next() - 0.2));
    const [, py] = keys[keys.length - 1];
    // A shoulder on each side keeps the faces from being plain triangles.
    keys.push([from + (x - from) * 0.55, y + (py - y) * (0.3 + next() * 0.2)]);
    keys.push([x, y], [x + width * 0.09, y + depth * 0.1]);
    if (i < count - 1) keys.push([x + (to - x) * 0.6, y + (saddle - y) * (0.6 + next() * 0.15)], [to, saddle]);
    from = to;
  }
  keys.push(end);
  return keys;
}

/** A side range filled down, reaching a little under the middle one so no seam shows. */
export const flankLand = (points: Point[]) =>
  shape([...points, [points[points.length - 1][0] + 60, 760], [points[0][0] - 60, 760]]);
