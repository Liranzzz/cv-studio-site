/*
  The pen line: one continuous broad-nib stroke telling a chaos-to-clarity story.

  01  It begins as a tangled knot of overlapping loops in the upper left
      (the job hunt as it feels), then pulls taut and slashes diagonally
      through the title toward panel 02.
  02-05  It rides the top and bottom margins and slashes across every panel
      boundary, swelling from 1.5px hairlines to 14px ink at the diagonals.
  06  Out of the last sweep it straightens into a single decisive ink shaft
      that ends in a sharp vermilion arrowhead aimed at the primary
      "Open CV Studio on GitHub" action.

  Width comes from a tilted calligraphic nib (flat runs thin, steep runs
  thick) plus per-keypoint pen pressure. The nib angle drifts with scroll
  progress so the stroke breathes as the reader travels.
*/

type Pt = { x: number; y: number; p?: number; fixed?: number };
export type PenEnd = { x: number; y: number };
export type PenShape = { body: string; arrow: string };

const MIN_W = 1.5;
const MAX_W = 14;
const SHAFT_W = 9;
const ARROW_L = 30;
const ARROW_HALF = 12;
const SAMPLES = 24;

// [x, y, pressure?] in panel units (x: 0-6, y: fraction of viewport height)
const ROUTE: [number, number, number?][] = [
  // 01 - pulled taut out of the knot, through the title
  [0.31, 0.37, 0.35], [0.42, 0.455, 0.9], [0.56, 0.56, 0.95], [0.7, 0.665, 0.6], [0.83, 0.765, 0.2], [0.94, 0.85],
  // into 02 - bottom margin
  [1.06, 0.905], [1.18, 0.913], [1.5, 0.915], [1.84, 0.91],
  // boundary 2 - slash up; 03 - top margin
  [1.985, 0.5], [2.05, 0.09], [2.16, 0.078], [2.5, 0.074], [2.84, 0.08],
  // boundary 3 - slash down; 04 - bottom margin
  [2.985, 0.5], [3.05, 0.89], [3.16, 0.912], [3.5, 0.915], [3.84, 0.91],
  // boundary 4 - slash up; 05 - top margin
  [3.985, 0.5], [4.05, 0.09], [4.16, 0.078], [4.5, 0.074], [4.84, 0.08],
  // the last sweep, curling down toward 06
  [4.93, 0.115, 0.3],
];

/* A deterministic scribble: ~3 overlapping loops with drifting centre and radius. */
function knot(w: number, h: number): Pt[] {
  const cx = 0.17 * w;
  const cy = 0.25 * h;
  const r = Math.min(w * 0.06, h * 0.1);
  const N = 22;
  const pts: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const a = -Math.PI * 0.75 + t * Math.PI * 2 * 3.2;
    const rr = r * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.7 + 0.4)));
    pts.push({
      x: cx + r * 0.5 * Math.sin(t * 5.1 + 1) + rr * Math.cos(a) * 1.3,
      y: cy + r * 0.45 * Math.cos(t * 4.3) + rr * Math.sin(a),
      p: 0.12 + 0.4 * Math.abs(Math.sin(i * 2.3)),
    });
  }
  return pts;
}

function catmull(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const t2 = t * t;
  const t3 = t2 * t;
  const f = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return {
    x: f(p0.x, p1.x, p2.x, p3.x),
    y: f(p0.y, p1.y, p2.y, p3.y),
    p: (p1.p ?? 0) + ((p2.p ?? 0) - (p1.p ?? 0)) * (t * t * (3 - 2 * t)),
  };
}

type Geometry = { pts: Pt[]; tip: Pt; dir: Pt };
let cache: { key: string; g: Geometry } | null = null;

function geometry(w: number, h: number, end?: PenEnd): Geometry {
  const tip = end ?? { x: 5.08 * w - 10, y: 0.58 * h };
  const key = `${w}|${h}|${Math.round(tip.x)}|${Math.round(tip.y)}`;
  if (cache?.key === key) return cache.g;

  // shaft: straight from S to the arrow base
  const S: Pt = { x: 4.975 * w, y: Math.min(0.2 * h, tip.y - 0.22 * h) };
  const len = Math.hypot(tip.x - S.x, tip.y - S.y) || 1;
  const dir = { x: (tip.x - S.x) / len, y: (tip.y - S.y) / len };
  const base = { x: tip.x - dir.x * ARROW_L * 0.8, y: tip.y - dir.y * ARROW_L * 0.8 };

  const P: Pt[] = [...knot(w, h), ...ROUTE.map(([x, y, p]) => ({ x: x * w, y: y * h, p: p ?? 0 })), { ...S, p: 1 }];
  // phantom control point so the curve meets the shaft tangentially
  const prev = P[P.length - 2];
  const k = Math.hypot(S.x - prev.x, S.y - prev.y);
  const phantom = { x: prev.x + dir.x * k * 2, y: prev.y + dir.y * k * 2 };

  const pts: Pt[] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)];
    const p3 = i + 2 < P.length ? P[i + 2] : phantom;
    for (let s = 0; s < SAMPLES; s++) pts.push(catmull(p0, P[i], P[i + 1], p3, s / SAMPLES));
  }
  const shaftSteps = 14;
  for (let s = 0; s <= shaftSteps; s++) {
    const t = s / shaftSteps;
    pts.push({ x: S.x + (base.x - S.x) * t, y: S.y + (base.y - S.y) * t, fixed: SHAFT_W });
  }

  const g = { pts, tip, dir };
  cache = { key, g };
  return g;
}

const r = (n: number) => Math.round(n * 10) / 10;

/** Closed ribbon polygon for the stroke, plus the arrowhead. `progress` is 0-1 across the track. */
export function penPath(w: number, h: number, progress: number, end?: PenEnd): PenShape {
  const { pts, tip, dir } = geometry(w, h, end);
  const n = pts.length;
  const nib = -0.18 + 0.14 * Math.sin(progress * Math.PI * 2);
  const phase = progress * Math.PI * 3;
  const left: string[] = [];
  const right: string[] = [];

  let prevW = MIN_W;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const s = i / (n - 1);

    let width: number;
    const fixed = pts[i].fixed;
    if (fixed) {
      width = fixed;
    } else {
      const theta = Math.atan2(dy, dx);
      const nibF = Math.max(Math.pow(Math.abs(Math.sin(theta - nib)), 2.4), pts[i].p ?? 0);
      const organic = 1 + 0.16 * Math.sin(s * 47 + phase) + 0.08 * Math.sin(s * 131 - phase * 0.7);
      const taper = Math.min(1, s / 0.012);
      width = Math.min(MAX_W, MIN_W + (MAX_W - MIN_W) * nibF * organic) * Math.max(0.2, taper);
    }
    // soften jumps so the ribbon never kinks between curve and shaft
    width = prevW + (width - prevW) * 0.6;
    prevW = width;

    const nx = (-dy / len) * width * 0.5;
    const ny = (dx / len) * width * 0.5;
    left.push(`${r(pts[i].x + nx)} ${r(pts[i].y + ny)}`);
    right.push(`${r(pts[i].x - nx)} ${r(pts[i].y - ny)}`);
  }
  const body = `M${left.join("L")}L${right.reverse().join("L")}Z`;

  const bx = tip.x - dir.x * ARROW_L;
  const by = tip.y - dir.y * ARROW_L;
  const nx = -dir.y * ARROW_HALF;
  const ny = dir.x * ARROW_HALF;
  const arrow = `M${r(bx + nx)} ${r(by + ny)}L${r(tip.x)} ${r(tip.y)}L${r(bx - nx)} ${r(by - ny)}Z`;

  return { body, arrow };
}
