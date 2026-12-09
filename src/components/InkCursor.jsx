import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

/** The normal cursor leaves a fading ink trail; a ring with a hint follows interactive things. */
export default function InkCursor() {
  const canvasRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const pts = [];
    const pos = { x: -100, y: -100 };
    const ringX = gsap.quickTo(ringRef.current, 'x', { duration: 0.35, ease: 'power3' });
    const ringY = gsap.quickTo(ringRef.current, 'y', { duration: 0.35, ease: 'power3' });
    const trail = !prefersReducedMotion();

    const onMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      ringX(pos.x);
      ringY(pos.y);
      if (trail) pts.push({ x: pos.x, y: pos.y, t: performance.now() });
    };

    const onOver = (e) => {
      const el = e.target.closest('a, button, [data-cursor], input, textarea, [role="tab"]');
      const label = el?.dataset?.cursor;
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
      gsap.to(ringRef.current, { opacity: el && !typing ? 1 : 0, scale: el ? (label ? 1.6 : 1) : 0.4, duration: 0.3 });
      ringRef.current.textContent = label && label !== 'draw' ? label : '';
    };


    let raf;
    const LIFE = 520;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const now = performance.now();
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      if (pts.length < 2) return;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const life = 1 - (now - b.t) / LIFE;
        const speed = Math.hypot(b.x - a.x, b.y - a.y);
        ctx.strokeStyle = `rgba(17,17,17,${life * 0.55})`;
        ctx.lineWidth = Math.max(0.5, (3.2 - Math.min(speed, 40) * 0.06) * life);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    };
    draw();

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerover', onOver);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="ink-canvas" aria-hidden="true" />
      <div ref={ringRef} className="ink-ring" aria-hidden="true" />
    </>
  );
}
