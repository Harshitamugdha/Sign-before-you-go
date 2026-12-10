import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import ScrollVelocity from './reactbits/ScrollVelocity';
import SplitText from './reactbits/SplitText';
import BlurText from './reactbits/BlurText';
import Stack from './reactbits/Stack';
import { SEM_LOVES } from '../data/messages';
import { useSpark } from '../context/SparkContext';
import { sound } from '../lib/audio';
import './LovedSem.css';

const HOOKS = [
  { name: 'Late-night labs', line: 'status: still debugging at 2:07am', note: 'the bug was one missing bracket. we still celebrated.' },
  { name: 'The canteen', line: 'order: 2 chai, 1 samosa, 47 opinions', note: 'every big decision this sem happened over chai.' },
  { name: 'Group projects', line: 'members: 4 / doing the work: 4 (eventually)', note: 'started as strangers, submitted as a team.' },
  { name: 'Exam week', line: 'sleep: 0 / notes: borrowed / hope: high', note: 'we survived it together. mostly on caffeine.' },
];

function TiltCard({ children, className = '' }) {
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rx = useSpring(useTransform(y, [0, 1], [8, -8]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(x, [0, 1], [-10, 10]), { stiffness: 200, damping: 18 });
  const glareX = useTransform(x, [0, 1], ['0%', '100%']);
  return (
    <motion.div
      className={`tilt ${className}`}
      style={{ rotateX: rx, rotateY: ry, '--gx': glareX }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width);
        y.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        x.set(0.5);
        y.set(0.5);
      }}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ type: 'spring', stiffness: 80, damping: 16 }}
    >
      {children}
    </motion.div>
  );
}

function Counter() {
  const [count, setCount] = useState(0);
  const { spark } = useSpark();
  const reactions = ['click it.', 'one down.', 'we lived.', 'again!', 'unstoppable.', 'ok, legend.'];
  return (
    <div className="counter-card">
      <span className="hand counter-label">try it. deadlines we survived:</span>
      <div className="counter-row">
        <button
          className="counter-btn"
          onClick={(e) => {
            setCount((c) => c + 1);
            spark(e.clientX, e.clientY);
            sound.tap();
          }}
          data-cursor="click"
        >
          +1 deadline
        </button>
        <div className="counter-num" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={count}
              initial={{ y: 60, opacity: 0, rotate: -12 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              exit={{ y: -60, opacity: 0, rotate: 12 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              {count}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={Math.min(count, reactions.length - 1)}
          className="hand counter-react"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
        >
          {reactions[Math.min(count, reactions.length - 1)]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export default function LovedSem({ messages }) {
  const notes = messages.slice(0, 6);
  const sectionRef = useRef(null);

  return (
    <section className="loved" id="loved" ref={sectionRef}>
      <div className="wrap loved-head">
        <SplitText tag="h2" text="We came for the grades." className="display loved-title" effect="skew" splitType="words" delay={90} textAlign="left" />
        <SplitText tag="h2" text="We stayed for each other." className="display loved-title italic" effect="skew" splitType="words" delay={90} textAlign="left" />
      </div>

      <div className="loved-marquee">
        <ScrollVelocity
          texts={[SEM_LOVES.join(' + ') + ' + ', 'Classes + People + Moments + Deadlines + Fests + Friends + ']}
          velocity={60}
          className="marquee-text"
          outlineAlternate
          skewWithVelocity={6}
          fadeEdges
          numCopies={4}
        />
      </div>

      <div className="wrap loved-grid">
        <div className="hooks">
          {HOOKS.map((h, i) => (
            <TiltCard key={h.name} className={`hook hook-${i}`}>
              <span className="hook-name">{h.name}</span>
              <code className="hook-line">{h.line}</code>
              <p className="hand hook-note">{h.note}</p>
            </TiltCard>
          ))}
          <Counter />
        </div>

        <div className="notes-side">
          <BlurText
            text="Sticky notes from the class. Drag the top one away to read the next."
            className="notes-caption"
            delay={60}
            animateBy="words"
          />
          <div className="notes-stack">
            <Stack
              layout="pile"
              sendToBackOnClick
              autoplay
              autoplayDelay={3600}
              pauseOnHover
              radius={4}
              tilt={18}
              cards={notes.map((m) => (
                <div key={m.id} className="note" style={{ fontFamily: `'${m.font}', cursive` }}>
                  <p>{m.message}</p>
                  <span>{m.name}</span>
                </div>
              ))}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
