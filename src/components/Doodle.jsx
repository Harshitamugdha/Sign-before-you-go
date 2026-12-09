// Hand-drawn doodles: black ink outline, crayon-coloured details and a soft watercolour wash.
// Strokes (.ink) are drawn on with GSAP DrawSVG; the wash (.wash) blooms in behind them.

const SHAPES = {
  sun: {
    color: 'var(--c-sun)',
    wash: 'M60 60 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0',
    ink: [
      { d: 'M60 60 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0' },
      { d: 'M60 18 L60 6 M60 102 L60 114 M18 60 L6 60 M102 60 L114 60 M30 30 L22 22 M90 90 L98 98 M90 30 L98 22 M30 90 L22 98', accent: true },
    ],
  },
  counter: {
    color: 'var(--c-sky)',
    wash: 'M24 34 L96 32 L98 88 L22 90 Z',
    ink: [
      { d: 'M20 40 Q20 28 32 28 L88 28 Q100 28 100 40 L100 80 Q100 92 88 92 L32 92 Q20 92 20 80 Z' },
      { d: 'M44 60 L76 60 M60 44 L60 76', accent: true },
      { d: 'M104 24 q8 -10 14 -2', accent: true },
    ],
  },
  arrow: {
    color: 'var(--c-leaf)',
    wash: 'M10 100 C 40 96, 70 44, 106 22 L112 40 C 80 56, 50 100, 18 108 Z',
    ink: [
      { d: 'M14 96 C 40 90, 60 40, 100 26' },
      { d: 'M80 22 L102 24 L96 46', accent: true },
      { d: 'M20 30 q10 -6 18 2 t18 2', accent: true },
    ],
  },
  heart: {
    color: 'var(--c-rose)',
    wash: 'M62 104 C 22 74, 12 46, 32 32 C 46 22, 58 32, 62 42 C 66 32, 78 22, 92 32 C 112 46, 102 74, 62 104 Z',
    ink: [
      { d: 'M60 100 C 20 70, 10 44, 30 30 C 44 20, 56 30, 60 40 C 64 30, 76 20, 90 30 C 110 44, 100 70, 60 100 Z' },
      { d: 'M20 20 l8 8 M100 18 l-8 8', accent: true },
    ],
  },
  bolt: {
    color: 'var(--c-sun)',
    wash: 'M72 10 L38 66 L62 66 L52 114 L92 50 L66 50 Z',
    ink: [
      { d: 'M68 8 L34 64 L58 64 L48 112 L88 48 L62 48 Z' },
      { d: 'M16 40 q8 4 4 12 M104 70 q-8 4 -4 12', accent: true },
    ],
  },
  pen: {
    color: 'var(--c-sky)',
    wash: 'M28 98 L86 40 L98 52 L40 110 L24 114 Z',
    ink: [
      { d: 'M24 96 L84 36 L96 48 L36 108 L20 112 Z' },
      { d: 'M78 42 L90 54' },
      { d: 'M14 30 c 10 -12 22 10 32 -2 s 20 -10 30 0', accent: true },
    ],
  },
};

export default function Doodle({ type = 'sun', className = '', size = 120 }) {
  const shape = SHAPES[type] || SHAPES.sun;
  return (
    <svg
      className={`doodle ${className}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      style={{ '--doodle': shape.color }}
    >
      <path className="wash" d={shape.wash} transform="translate(4 3)" />
      {shape.ink.map((p, i) => (
        <path
          key={i}
          className={`ink ${p.accent ? 'accent' : ''}`}
          d={p.d}
          strokeWidth={p.accent ? 2.6 : 2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
