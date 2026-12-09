import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ScrollTrigger, gsap } from '../lib/gsap';

const SECTIONS = [
  ['#top', 'cover'],
  ['#book', 'chapters'],
  ['#loved', 'interlude'],
  ['#wall', 'the wall'],
  ['#outro', 'cleanup'],
];

export default function PageIndicator({ ready }) {
  const barRef = useRef(null);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!ready) return undefined;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => gsap.set(barRef.current, { scaleX: self.progress }),
    });
    const sections = SECTIONS.map(([id], i) =>
      ScrollTrigger.create({ trigger: id, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && setIdx(i) })
    );
    return () => {
      st.kill();
      sections.forEach((s) => s.kill());
    };
  }, [ready]);

  return (
    <div className="page-indicator" aria-hidden="true">
      <span className="num">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={idx} style={{ display: 'inline-block' }} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }}>
            {String(idx + 1).padStart(2, '0')}
          </motion.span>
        </AnimatePresence>
      </span>
      <div className="bar">
        <i ref={barRef} />
      </div>
      <span>{SECTIONS[idx][1]}</span>
    </div>
  );
}
