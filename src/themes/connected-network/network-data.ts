// Layout of the hero network. No DOM access here: the same data feeds the
// static SVG rendered at build time and the canvas in network.ts.
//
// Coordinates are 0..1 inside a "frame" (the box the composition lives in).
// Depth: 0 = far (large soft discs), 1 = middle, 2 = near (small sharp dots).

export interface NetNode {
  x: number;
  y: number;
  depth: 0 | 1 | 2;
  r: number;
  /** The one bright node; the beams start here. */
  bright?: boolean;
}

export interface Layout {
  nodes: NetNode[];
  /** Two nodes are joined when closer than this (in frame widths). */
  reach: number;
  /** Frame height divided by frame width, used for distances. */
  aspect: number;
  /** Node indices that receive a tapered beam from the bright node. */
  beams: number[];
}

const n = (x: number, y: number, depth: 0 | 1 | 2, r: number, bright?: boolean): NetNode => ({ x, y, depth, r, bright });

/** Hand composed: one path from lower left to upper right, open space around it. */
export const WIDE: Layout = {
  aspect: 640 / 720,
  reach: 0.34,
  beams: [9, 12, 14, 15],
  nodes: [
    n(0.2, 0.3, 0, 30), n(0.55, 0.1, 0, 22), n(0.9, 0.45, 0, 34), n(0.4, 0.82, 0, 26), n(0.82, 0.86, 0, 22),
    n(0.1, 0.7, 1, 9), n(0.33, 0.57, 1, 11), n(0.52, 0.34, 1, 8), n(0.7, 0.66, 1, 12), n(0.93, 0.14, 1, 9), n(0.3, 0.14, 1, 8),
    n(0.18, 0.9, 2, 5), n(0.46, 0.66, 2, 6), n(0.66, 0.4, 2, 7, true), n(0.82, 0.24, 2, 5), n(0.88, 0.68, 2, 5),
  ],
};

/** Phones: eight nodes in a band above the text. */
export const NARROW: Layout = {
  aspect: 200 / 360,
  reach: 0.33,
  beams: [5],
  nodes: [
    n(0.16, 0.3, 0, 18), n(0.84, 0.72, 0, 20),
    n(0.08, 0.76, 1, 7), n(0.3, 0.6, 1, 8), n(0.52, 0.28, 1, 6),
    n(0.93, 0.18, 2, 5), n(0.7, 0.42, 2, 6, true), n(0.5, 0.78, 2, 4),
  ],
};

/** Links between nodes whose depths differ by at most one, with a 0..1 strength. */
export function links(layout: Layout): { a: number; b: number; strength: number }[] {
  const { nodes, reach, aspect } = layout;
  const out: { a: number; b: number; strength: number }[] = [];
  for (let a = 0; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length; b++) {
      if (Math.abs(nodes[a].depth - nodes[b].depth) > 1) continue;
      const d = Math.hypot(nodes[a].x - nodes[b].x, (nodes[a].y - nodes[b].y) * aspect);
      if (d < reach) out.push({ a, b, strength: Math.min(1, (1 - d / reach) * 2.2) });
    }
  }
  return out;
}

/** Small seeded random generator, so every visit gets the same composition. */
export function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

/**
 * The quiet layout behind the rest of the page, in viewport fractions: the
 * same nodes pushed out towards the left and right edges, away from the text.
 */
export function ambient(count: number): { x: number; y: number }[] {
  const rand = seeded(7);
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 === 0;
    const row = Math.floor(i / 2) / Math.ceil(count / 2);
    const inset = 0.02 + rand() * 0.2;
    return { x: side ? inset : 1 - inset, y: row + rand() * 0.11 };
  });
}

/**
 * The closing layout: the same nodes in a loose ring. Coordinates are in units
 * of the ring's radii (x = 1 is the right edge of the ring), so the caller
 * sizes it around whatever it should surround. Far discs sit further out.
 */
export function gatherRing(nodes: NetNode[]): { x: number; y: number }[] {
  const rand = seeded(23);
  // Shuffle the seats so the depths are mixed evenly round the ring.
  const seats = nodes.map((_, i) => i);
  for (let i = seats.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [seats[i], seats[j]] = [seats[j], seats[i]];
  }
  return nodes.map((node, i) => {
    const angle = ((seats[i] + (rand() - 0.5) * 0.5) / nodes.length) * Math.PI * 2;
    const radius = [1.22, 1.04, 0.92][node.depth] + (rand() - 0.5) * 0.12;
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
  });
}
