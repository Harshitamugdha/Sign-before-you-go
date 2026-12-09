import { getStroke } from 'perfect-freehand';

export const PAD_W = 400;
export const PAD_H = 160;

export const STROKE_OPTIONS = {
  size: 5.5,
  thinning: 0.65,
  smoothing: 0.55,
  streamline: 0.45,
  start: { taper: 12, cap: true },
  end: { taper: 18, cap: true },
};

const avg = (a, b) => (a + b) / 2;

// From the perfect-freehand README: outline points -> smooth SVG path.
export function outlineToPath(points, closed = true) {
  const len = points.length;
  if (len < 4) return '';
  let a = points[0];
  let b = points[1];
  const c = points[2];
  let d = `M${a[0].toFixed(2)},${a[1].toFixed(2)} Q${b[0].toFixed(2)},${b[1].toFixed(2)} ${avg(b[0], c[0]).toFixed(2)},${avg(b[1], c[1]).toFixed(2)} T`;
  for (let i = 2, max = len - 1; i < max; i++) {
    a = points[i];
    b = points[i + 1];
    d += `${avg(a[0], b[0]).toFixed(2)},${avg(a[1], b[1]).toFixed(2)} `;
  }
  if (closed) d += 'Z';
  return d;
}

export const strokeToPath = (pts, opts = {}) =>
  outlineToPath(getStroke(pts, { ...STROKE_OPTIONS, simulatePressure: pts.every((p) => p[2] === 0.5), ...opts }));

// Seeded random so each name gets the same flourish every time.
export function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A loopy underline flourish, like the swoosh people add under a signature.
export function flourishPath(name, w = 220, h = 40) {
  const r = seeded(name);
  const y0 = h * 0.55;
  const amp = 6 + r() * 8;
  const loops = 1 + Math.floor(r() * 2);
  let d = `M 4 ${y0 + r() * 6}`;
  const steps = 24;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = 4 + t * (w - 8);
    const y = y0 + Math.sin(t * Math.PI * loops * 2 + r() * 0.3) * amp * (1 - t * 0.6) - t * 6;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

export const rotationFor = (id) => {
  const r = seeded(id);
  return (r() - 0.5) * 6;
};
