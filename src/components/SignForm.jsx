import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import SignaturePad from './SignaturePad';
import Magnet from './reactbits/Magnet';
import { ArrowCounterClockwise, Atom, Eraser, PenNib, Sparkle } from '@phosphor-icons/react';
import { sound } from '../lib/audio';
import { FONTS } from '../data/messages';
import { Flip } from '../lib/gsap';
import { setPendingFlip } from '../lib/flipBus';
import { scrollToTarget } from '../lib/scroll';
import { useSpark } from '../context/SparkContext';

const MAX = 180;

export default function SignForm({ onSign }) {
  const paperRef = useRef(null);
  const padRef = useRef(null);
  const btnRef = useRef(null);
  const { spark } = useSpark();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [topic, setTopic] = useState('react');
  const [font, setFont] = useState(FONTS[0]);
  const [strokes, setStrokes] = useState([]);
  const [sent, setSent] = useState(false);

  const valid = name.trim().length > 0 && message.trim().length > 2;

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    const entry = {
      name: name.trim().slice(0, 28),
      message: message.trim().slice(0, MAX),
      topic,
      font,
      strokes: strokes.length ? strokes : undefined,
    };
    const b = btnRef.current?.getBoundingClientRect();
    if (b) spark(b.left + b.width / 2, b.top + b.height / 2);
    sound.pin();

    const go = () => {
      setPendingFlip('new-sig', Flip.getState(paperRef.current));
      onSign(entry);
      setName('');
      setMessage('');
      setStrokes([]);
      padRef.current?.clear();
      setSent(true);
      setTimeout(() => setSent(false), 3200);
    };
    // Bring the top of the wall into view so the card can fly into its spot.
    const grid = document.getElementById('wall-grid');
    const top = grid?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.6) scrollToTarget('#wall-grid', { offset: -110, duration: 1, onComplete: go });
    else go();
  };

  return (
    <form className="sign-form" onSubmit={submit}>
      <div className="sign-paper" ref={paperRef} data-flip-id="new-sig">
        <p className="hand sign-hint">sign it like it's the last day</p>

        <label className="field">
          <span>Your name</span>
          <small className="helper">First name is plenty.</small>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Priya from row 3"
            maxLength={28}
            autoComplete="off"
          />
        </label>

        <div className="field">
          <span>This message is about</span>
          <div className="toggle" role="radiogroup">
            {[
              ['react', 'ReactJS', Atom],
              ['sem', 'This sem', Sparkle],
            ].map(([k, label, Icon]) => (
              <button
                type="button"
                key={k}
                role="radio"
                aria-checked={topic === k}
                className={topic === k ? 'on' : ''}
                onClick={() => setTopic(k)}
              >
                {topic === k && <motion.span layoutId="topic-pill" className="toggle-pill" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                <Icon size={15} weight="bold" /> {label}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span>
            What did you love? <em className="count">{message.length}/{MAX}</em>
          </span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
            placeholder={topic === 'react' ? 'Hooks changed my life because…' : 'The best part of this semester was…'}
            rows={3}
            style={{ fontFamily: `'${font}', cursive` }}
          />
        </label>

        <div className="field">
          <span>Handwriting</span>
          <div className="fonts">
            {FONTS.map((f) => (
              <button type="button" key={f} className={font === f ? 'on' : ''} style={{ fontFamily: `'${f}', cursive` }} onClick={() => setFont(f)}>
                Aa
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span>
            Signature <em className="count">(optional, draw it!)</em>
          </span>
          <SignaturePad ref={padRef} onChange={setStrokes} />
          <div className="pad-tools">
            <button type="button" onClick={() => padRef.current?.undo()} disabled={!strokes.length}>
              <ArrowCounterClockwise size={14} weight="bold" /> undo
            </button>
            <button type="button" onClick={() => padRef.current?.clear()} disabled={!strokes.length}>
              <Eraser size={14} weight="bold" /> clear
            </button>
          </div>
        </div>
      </div>

      <div className="sign-actions">
        <Magnet padding={60} magnetStrength={3}>
          <button ref={btnRef} className="btn" type="submit" disabled={!valid} data-cursor="sign">
            <PenNib size={18} weight="bold" /> Pin my note
          </button>
        </Magnet>
        <AnimatePresence>
          {sent && (
            <motion.span
              className="hand sent-note"
              initial={{ opacity: 0, y: 10, rotate: -4 }}
              animate={{ opacity: 1, y: 0, rotate: -2 }}
              exit={{ opacity: 0, y: -10 }}
            >
              you're on the wall!
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
