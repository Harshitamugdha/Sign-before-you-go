import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { SquaresFour } from '@phosphor-icons/react';
import { TOPICS } from '../data/messages';
import { sound } from '../lib/audio';
import SignatureCard, { TOPIC_ICONS } from './SignatureCard';
import SignatureModal from './SignatureModal';
import SignForm from './SignForm';
import SplitText from './reactbits/SplitText';
import { Flip, gsap, useGSAP } from '../lib/gsap';
import { takePendingFlip } from '../lib/flipBus';
import { useSpark } from '../context/SparkContext';

const ShirtWall = lazy(() => import('../three/ShirtWall'));

const FILTERS = [['all', 'Everything', SquaresFour], ...TOPICS.map((t) => [t.key, t.label, TOPIC_ICONS[t.key]])];

const STATUS_TEXT = {
  live: 'live: new notes appear as people sign',
  loading: 'connecting to the wall…',
  offline: "can't reach the wall right now. Your note will be saved and sent later.",
};

function useColumns(ref) {
  const [cols, setCols] = useState(2);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setCols(w < 520 ? 1 : w < 980 ? 2 : 3);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return cols;
}

export default function SignatureWall({ messages, addMessage, removeMessage, canRemove = () => false, status = 'local' }) {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const countRef = useRef(null);
  const cols = useColumns(gridRef);
  const { spark } = useSpark();
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const [freshId, setFreshId] = useState(null);

  const visible = useMemo(() => messages.filter((m) => filter === 'all' || m.topic === filter), [messages, filter]);
  const columns = useMemo(() => {
    const out = Array.from({ length: cols }, () => []);
    visible.forEach((m, i) => out[i % cols].push({ m, i }));
    return out;
  }, [visible, cols]);

  const handleSign = (entry) => {
    setFilter('all');
    const msg = addMessage(entry);
    setFreshId(msg.id);
  };

  // Fly the form paper into the new card's spot.
  useLayoutEffect(() => {
    if (!freshId) return;
    const state = takePendingFlip('new-sig');
    const target = gridRef.current?.querySelector(`[data-fresh="true"]`);
    if (!state || !target) return;
    Flip.from(state, {
      targets: target,
      duration: 1.3,
      ease: 'power3.inOut',
      scale: true,
      absolute: true,
      zIndex: 60,
      onComplete: () => {
        const r = target.getBoundingClientRect();
        spark(r.left + r.width / 2, r.top + 20);
        spark(r.left + 20, r.top + r.height / 2);
        spark(r.right - 20, r.top + r.height / 2);
      },
    });
  }, [freshId, spark]);

  // Signature counter rolls up when the section scrolls in.
  useGSAP(
    () => {
      const obj = { n: 0 };
      gsap.to(obj, {
        n: messages.length,
        duration: 1.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
        onUpdate: () => {
          if (countRef.current) countRef.current.textContent = Math.round(obj.n);
        },
      });
    },
    { scope: sectionRef, dependencies: [messages.length] }
  );

  return (
    <section id="wall" className="wall" ref={sectionRef}>
      <Suspense fallback={null}>
        <ShirtWall />
      </Suspense>

      <div className="wrap wall-inner">
        <header className="wall-head">
          <SplitText
            tag="h2"
            text="Sign the wall."
            className="display wall-title"
            effect="flip"
            delay={40}
            textAlign="left"
          />
          <p className="wall-sub">
            <span ref={countRef} className="hl rose">0</span> notes so far. Read what the class loved about this semester, then add yours.
          </p>
          {STATUS_TEXT[status] && (
            <p className={`wall-status ${status}`} role="status">
              <span className="wall-status-dot" aria-hidden="true" />
              {STATUS_TEXT[status]}
            </p>
          )}
        </header>

        <div className="wall-layout">
          <aside className="wall-aside">
            <SignForm onSign={handleSign} />
          </aside>

          <div className="wall-main">
            <LayoutGroup>
              <div className="filters" role="tablist">
                {FILTERS.map(([k, label, Icon]) => (
                  <button
                    key={k}
                    role="tab"
                    aria-selected={filter === k}
                    className={filter === k ? 'on' : ''}
                    onClick={() => {
                      sound.tap();
                      setFilter(k);
                    }}
                  >
                    {filter === k && <motion.span layoutId="filter-pill" className="filter-pill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                    <Icon size={15} weight="bold" /> {label}
                  </button>
                ))}
              </div>

              <div className="wall-grid" id="wall-grid" ref={gridRef} style={{ '--cols': cols }}>
                {columns.map((col, ci) => (
                  <div className="wall-col" key={ci}>
                    {col.map(({ m, i }) => (
                      <motion.div layout="position" key={m.id} className="sig-slot">
                        <div data-flip-id={m.id === freshId ? 'new-sig' : undefined} data-fresh={m.id === freshId ? 'true' : undefined}>
                          <SignatureCard msg={m} index={i} fresh={m.id === freshId} mine={canRemove(m.id)} onOpen={setOpen} />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ))}
              </div>
            </LayoutGroup>
          </div>
        </div>
      </div>

      <SignatureModal
        msg={open}
        canRemove={open ? canRemove(open.id) : false}
        onRemove={async (id) => {
          const ok = await removeMessage(id);
          if (ok) {
            sound.flip();
            setOpen(null);
          }
          return ok;
        }}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
