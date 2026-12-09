import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { PenNib } from '@phosphor-icons/react';
import Magnet from './reactbits/Magnet';
import SoundToggle from './SoundToggle';
import { scrollToTarget } from '../lib/scroll';
import { ScrollTrigger } from '../lib/gsap';

const LINKS = [
  ['#book', 'The book'],
  ['#loved', 'Loved'],
  ['#wall', 'The wall'],
  ['#outro', 'Goodbye'],
];

export default function Nav({ ready }) {
  const [active, setActive] = useState('');

  useEffect(() => {
    if (!ready) return undefined;
    const triggers = LINKS.map(([id]) =>
      ScrollTrigger.create({
        trigger: id,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && setActive(id),
        onLeaveBack: () => id === '#book' && setActive(''),
      })
    );
    return () => triggers.forEach((t) => t.kill());
  }, [ready]);

  return (
    <motion.nav
      className="nav"
      initial={{ y: -80, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : undefined}
      transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.3 }}
    >
      <button className="nav-logo" onClick={() => scrollToTarget(0, { offset: 0 })} aria-label="Back to top">
        sign before you go
      </button>
      <div className="nav-links">
        {LINKS.map(([id, label]) => (
          <button key={id} className={active === id ? 'active' : ''} onClick={() => scrollToTarget(id, { offset: 0 })}>
            {active === id && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
            {label}
          </button>
        ))}
      </div>
      <div className="nav-right">
        <SoundToggle ready={ready} />
        <Magnet padding={50} magnetStrength={3}>
        <button className="btn nav-cta" onClick={() => scrollToTarget('#wall-grid', { offset: -110 })} data-cursor="sign">
          <PenNib size={16} weight="bold" /> Sign the wall
          </button>
        </Magnet>
      </div>
    </motion.nav>
  );
}
