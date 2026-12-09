import { useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowUp } from '@phosphor-icons/react';
import TextPressure from './reactbits/TextPressure';
import Magnet from './reactbits/Magnet';
import { FONTS } from '../data/messages';
import { gsap, SplitText, useGSAP } from '../lib/gsap';
import { scrollToTarget } from '../lib/scroll';
import './Outro.css';

const CODE = `useEffect(() => {
  const semester = mount("August");
  return () => {
    saveMemories(friends, bugs, chai);
    semester.unmount(); // see you next sem
  };
}, []);`;

export default function Outro({ messages }) {
  const section = useRef(null);
  const names = [...new Map(messages.map((m) => [m.name, m])).values()];

  useGSAP(
    () => {
      // the cleanup function types itself out, like the last commit of the semester
      const split = SplitText.create('.outro-code code', { type: 'chars' });
      gsap.set(split.chars, { opacity: 0 });
      gsap.to(split.chars, {
        opacity: 1,
        duration: 0.01,
        stagger: 0.018,
        ease: 'none',
        scrollTrigger: { trigger: '.outro-code', start: 'top 75%' },
      });
      gsap.fromTo('.outro-caret', { opacity: 1 }, { opacity: 0, repeat: -1, yoyo: true, duration: 0.5, ease: 'steps(1)' });

      gsap.from('.outro-pressure', {
        scale: 0.6,
        opacity: 0,
        filter: 'blur(20px)',
        ease: 'power3.out',
        scrollTrigger: { trigger: '.outro-pressure', start: 'top 90%', end: 'top 40%', scrub: 1 },
      });

      gsap.fromTo(
        '.outro-sign path',
        { drawSVG: '0%' },
        { drawSVG: '100%', duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: '.outro-sign', start: 'top 95%' } }
      );
      return () => split.revert();
    },
    { scope: section }
  );

  return (
    <section className="outro" id="outro" ref={section}>
      <div className="wrap">
        <div className="outro-code">
          <h2>
            Every component <em>unmounts.</em>
            <br />
            The memories stay in state.
          </h2>
          <pre>
            <code>{CODE}</code>
            <span className="outro-caret">▍</span>
          </pre>
        </div>
      </div>

      <div className="outro-pressure">
        <TextPressure text="see you next sem" textColor="#111111" minFontSize={36} weight width italic flex />
      </div>

      <div className="wrap outro-names">
        <h3>Signed by</h3>
        <div className="names-cloud">
          {names.map((m, i) => (
            <motion.span
              key={m.name}
              style={{ fontFamily: `'${m.font || FONTS[i % FONTS.length]}', cursive`, rotate: ((i * 37) % 9) - 4 }}
              initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ duration: 0.6, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
            >
              {m.name}
            </motion.span>
          ))}
        </div>
      </div>

      <footer className="wrap footer">
        <svg className="outro-sign" viewBox="0 0 300 80" width="260" aria-hidden="true">
          <path
            d="M10 55 C 30 10, 45 70, 60 40 S 80 20, 90 45 S 110 60, 120 35 C 128 20, 140 60, 150 40 S 175 30, 185 50 C 200 75, 230 20, 290 30"
            fill="none"
            stroke="#111"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <p className="footer-line">
          Made in pure React with useState, useEffect and too much chai.
          <br />
          Built with Three.js, GSAP, Motion, React Bits and Lenis. Music is generated live in your browser.
        </p>
        <Magnet padding={70} magnetStrength={2.5}>
          <button className="btn ghost" onClick={() => scrollToTarget(0, { offset: 0, duration: 2.4 })} data-cursor="top">
            <ArrowUp size={16} weight="bold" /> Back to the cover
          </button>
        </Magnet>
      </footer>
    </section>
  );
}
