import { useEffect, useMemo, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { PAD_H, PAD_W, flourishPath, strokeToPath } from '../lib/ink';

/**
 * Draws a signature as if someone is signing it right now.
 * - Hand-drawn strokes (from the signature pad) replay point by point.
 * - Otherwise the name is traced in a handwriting font, then a flourish is drawn under it.
 */
export default function SignatureInk({ name, font = 'Caveat', strokes, play = true, duration = 1.6, delay = 0, className = '' }) {
  const svgRef = useRef(null);
  const pathRefs = useRef([]);
  const hasStrokes = Array.isArray(strokes) && strokes.length > 0;
  const flourish = useMemo(() => flourishPath(name || 'x', 260, 40), [name]);

  // Replay hand-drawn strokes in order, like a pen moving.
  useEffect(() => {
    if (!hasStrokes || !play) return undefined;
    const total = strokes.reduce((n, s) => n + s.length, 0);
    const paths = pathRefs.current;
    if (prefersReducedMotion()) {
      strokes.forEach((s, i) => paths[i]?.setAttribute('d', strokeToPath(s)));
      return undefined;
    }
    paths.forEach((p) => p?.setAttribute('d', ''));
    const state = { k: 0 };
    const tween = gsap.to(state, {
      k: total,
      duration: duration * Math.min(1.8, Math.max(0.8, total / 160)),
      delay,
      ease: 'none',
      onUpdate: () => {
        let left = Math.floor(state.k);
        strokes.forEach((s, i) => {
          const n = Math.max(0, Math.min(s.length, left));
          left -= s.length;
          const el = paths[i];
          if (!el) return;
          if (n < 2) el.setAttribute('d', '');
          else el.setAttribute('d', strokeToPath(s.slice(0, n), { last: n === s.length }));
        });
      },
    });
    return () => tween.kill();
  }, [hasStrokes, strokes, play, duration, delay]);

  // Trace a font signature: outline first, then fill, then the swoosh.
  useEffect(() => {
    if (hasStrokes || !svgRef.current) return undefined;
    const text = svgRef.current.querySelector('.sig-text');
    const swoosh = svgRef.current.querySelector('.sig-swoosh');
    if (prefersReducedMotion()) {
      gsap.set(text, { strokeDashoffset: 0, fillOpacity: 1 });
      gsap.set(swoosh, { drawSVG: '100%' });
      return undefined;
    }
    if (!play) {
      gsap.set(text, { strokeDashoffset: 900, fillOpacity: 0 });
      gsap.set(swoosh, { drawSVG: '0%' });
      return undefined;
    }
    const tl = gsap.timeline({ delay });
    tl.fromTo(text, { strokeDashoffset: 900 }, { strokeDashoffset: 0, duration, ease: 'power1.inOut' })
      .fromTo(text, { fillOpacity: 0 }, { fillOpacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.45')
      .fromTo(swoosh, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.7, ease: 'power2.inOut' }, '-=0.35');
    return () => tl.kill();
  }, [hasStrokes, play, duration, delay, name]);

  if (hasStrokes) {
    return (
      <svg className={`sig-ink ${className}`} viewBox={`0 0 ${PAD_W} ${PAD_H}`} role="img" aria-label={`Signature of ${name}`}>
        {strokes.map((_, i) => (
          <path key={i} ref={(el) => (pathRefs.current[i] = el)} fill="currentColor" />
        ))}
      </svg>
    );
  }

  return (
    <svg ref={svgRef} className={`sig-ink ${className}`} viewBox="0 0 280 110" role="img" aria-label={`Signature of ${name}`}>
      <text
        className="sig-text"
        x="10"
        y="62"
        fontFamily={`'${font}', cursive`}
        fontSize={font === 'La Belle Aurore' || font === 'Nothing You Could Do' ? 40 : 56}
        fill="currentColor"
        fillOpacity="0"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeDasharray="900"
        strokeDashoffset="900"
      >
        {name}
      </text>
      <path
        className="sig-swoosh"
        d={flourish}
        transform="translate(8 62)"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
