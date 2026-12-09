import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { PAD_H, PAD_W, strokeToPath } from '../lib/ink';
import { sound } from '../lib/audio';

/** A drawing pad. Captures strokes as [x, y, pressure] in a 400 x 160 box. */
const SignaturePad = forwardRef(function SignaturePad({ onChange }, ref) {
  const svgRef = useRef(null);
  const [strokes, setStrokes] = useState([]);
  const [current, setCurrent] = useState(null);
  const drawing = useRef(false);
  const live = useRef([]);
  const lastScratch = useRef(0);

  const toPoint = (e) => {
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * PAD_W;
    const y = ((e.clientY - rect.top) / rect.height) * PAD_H;
    const p = e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5;
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10, p];
  };

  const commit = useCallback(
    (next) => {
      setStrokes(next);
      onChange?.(next);
    },
    [onChange]
  );

  useImperativeHandle(ref, () => ({
    clear: () => {
      setCurrent(null);
      commit([]);
    },
    undo: () => commit(strokes.slice(0, -1)),
    getStrokes: () => strokes,
  }));

  const down = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    live.current = [toPoint(e)];
    setCurrent(live.current);
  };

  const move = (e) => {
    if (!drawing.current) return;
    live.current = [...live.current, toPoint(e)];
    setCurrent(live.current);
    const now = performance.now();
    if (now - lastScratch.current > 70) {
      lastScratch.current = now;
      sound.scratch();
    }
  };

  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const c = live.current;
    live.current = [];
    setCurrent(null);
    if (c.length > 1) commit([...strokes, c]);
  };

  return (
    <div className={`sig-pad ${strokes.length || current ? 'has-ink' : ''}`}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${PAD_W} ${PAD_H}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={up}
        role="img"
        aria-label="Signature drawing pad"
        data-cursor="draw"
      >
        <line x1="24" x2={PAD_W - 24} y1={PAD_H - 34} y2={PAD_H - 34} className="sig-pad-line" />
        <text x="24" y={PAD_H - 14} className="sig-pad-x">
          sign here
        </text>
        {strokes.map((s, i) => (
          <path key={i} d={strokeToPath(s)} fill="currentColor" />
        ))}
        {current && current.length > 1 && <path d={strokeToPath(current, { last: false })} fill="currentColor" />}
      </svg>
    </div>
  );
});

export default SignaturePad;
