import { useEffect } from 'react';
import { motion } from 'motion/react';
import { SpeakerSimpleHigh, SpeakerSimpleSlash } from '@phosphor-icons/react';
import { sound } from '../lib/audio';
import { ScrollTrigger } from '../lib/gsap';
import useSound from '../hooks/useSound';
import './SoundToggle.css';

/** A tiny turntable: the record spins and the bars move while the nostalgic lofi track plays. */
export default function SoundToggle({ ready }) {
  const on = useSound();

  useEffect(() => {
    if (!ready) return undefined;
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => sound.setBrightness(s.progress) });
    return () => st.kill();
  }, [ready]);

  return (
    <motion.button
      className={`sound ${on ? 'is-on' : ''}`}
      onClick={() => sound.toggle()}
      aria-pressed={on}
      aria-label={on ? 'Turn music off' : 'Turn music on'}
      data-cursor={on ? 'mute' : 'play'}
      title={on ? 'Music on: nostalgic lofi for the last day' : 'Music off'}
      whileTap={{ scale: 0.94 }}
    >
      <span className="sound-record" aria-hidden="true">
        <span className="sound-label" />
      </span>
      <span className="sound-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="sound-text">
        {on ? <SpeakerSimpleHigh size={14} weight="bold" /> : <SpeakerSimpleSlash size={14} weight="bold" />}
      </span>
    </motion.button>
  );
}
