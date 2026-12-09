import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SpeakerSimpleHigh, SpeakerSimpleSlash } from '@phosphor-icons/react';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { loadFonts } from '../lib/fonts';
import { sound } from '../lib/audio';
import './Preloader.css';

export default function Preloader({ onDone }) {
  const root = useRef(null);
  const primaryRef = useRef(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [choose, setChoose] = useState(false);

  useEffect(() => {
    document.body.classList.add('is-loading');
    loadFonts().then(() => setFontsReady(true));
    return () => document.body.classList.remove('is-loading');
  }, []);

  useEffect(() => {
    if (choose) primaryRef.current?.focus();
  }, [choose]);

  // Signature writes itself while the counter runs, then we ask about sound.
  useGSAP(
    () => {
      if (!fontsReady) return;
      if (prefersReducedMotion()) {
        gsap.set('.pre-text', { strokeDashoffset: 0, fillOpacity: 1 });
        gsap.set('.pre-swoosh', { drawSVG: '100%' });
        setChoose(true);
        return;
      }
      const count = { v: 0 };
      const num = root.current.querySelector('.pre-num');
      gsap
        .timeline({ onComplete: () => setChoose(true) })
        .to(count, { v: 100, duration: 2.4, ease: 'power2.inOut', onUpdate: () => (num.textContent = String(Math.round(count.v)).padStart(3, '0')) }, 0)
        .fromTo('.pre-text', { strokeDashoffset: 1200 }, { strokeDashoffset: 0, duration: 1.9, ease: 'power1.inOut' }, 0.1)
        .to('.pre-text', { fillOpacity: 1, duration: 0.5 }, 1.6)
        .fromTo('.pre-swoosh', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.7, ease: 'power2.inOut' }, 1.75)
        .fromTo('.pre-nib', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.1)
        .to('.pre-nib', { x: 410, duration: 1.9, ease: 'power1.inOut' }, 0.1)
        .to('.pre-nib', { opacity: 0, duration: 0.2 }, 2.2);
    },
    { scope: root, dependencies: [fontsReady] }
  );

  const enter = (withSound) => {
    if (withSound) sound.start();
    setChoose(false);
    const finish = () => {
      document.body.classList.remove('is-loading');
      onDone();
    };
    if (prefersReducedMotion()) return finish();
    gsap
      .timeline({ onComplete: finish })
      .to(root.current.querySelector('.pre-meta'), { opacity: 0, y: -10, duration: 0.3 }, 0)
      .to(root.current.querySelector('.pre-sig'), { scale: 0.92, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.05)
      .to(root.current.querySelector('.pre-panel.top'), { yPercent: -100, duration: 1, ease: 'expo.inOut' }, 0.3)
      .to(root.current.querySelector('.pre-panel.bottom'), { yPercent: 100, duration: 1, ease: 'expo.inOut' }, 0.3);
  };

  return (
    <div className="preloader" ref={root} role="dialog" aria-label="Welcome">
      <div className="pre-panel top" />
      <div className="pre-panel bottom" />
      <div className="pre-center">
        <svg className="pre-sig" viewBox="0 0 520 170" width="min(520px, 86vw)" aria-hidden="true">
          <text
            className="pre-text"
            x="30"
            y="105"
            fontFamily="'La Belle Aurore', cursive"
            fontSize="78"
            fill="#111"
            fillOpacity="0"
            stroke="#111"
            strokeWidth="1"
            strokeDasharray="1200"
            strokeDashoffset="1200"
          >
            Class of '26
          </text>
          <path className="pre-swoosh" d="M40 135 C 140 118, 260 150, 330 128 S 450 112, 490 122" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" />
          <g className="pre-nib" transform="translate(30 70)">
            <path d="M0 34 L10 4 L20 34 L10 44 Z" fill="#111" transform="rotate(-150 10 24)" />
          </g>
        </svg>

        <AnimatePresence>
          {choose && (
            <motion.div
              className="pre-choose"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 140, damping: 18 }}
            >
              <button ref={primaryRef} className="btn" onClick={() => enter(true)}>
                <SpeakerSimpleHigh size={18} weight="bold" /> Enter with sound
              </button>
              <button className="btn ghost" onClick={() => enter(false)}>
                <SpeakerSimpleSlash size={18} weight="bold" /> Enter quietly
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="pre-meta" aria-hidden="true">
        <span className="hand pre-hint">best with headphones</span>
        <span className="pre-num">000</span>
      </div>
    </div>
  );
}
