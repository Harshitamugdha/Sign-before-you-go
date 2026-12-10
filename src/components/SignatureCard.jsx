import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { BookOpenText, Sparkle, UsersThree } from '@phosphor-icons/react';
import { normalizeTopic, TOPICS } from '../data/messages';
import SignatureInk from './SignatureInk';
import { sound } from '../lib/audio';
import { rotationFor, seeded } from '../lib/ink';

export const TOPIC_ICONS = { classes: BookOpenText, people: UsersThree, moments: Sparkle };

export function TopicLabel({ topic }) {
  const key = normalizeTopic(topic);
  const Icon = TOPIC_ICONS[key];
  return (
    <span className={`sig-topic ${key}`}>
      <Icon size={13} weight="bold" />
      {TOPICS.find((t) => t.key === key).tag}
    </span>
  );
}

export default function SignatureCard({ msg, fresh = false, mine = false, onOpen, index = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const rot = rotationFor(msg.id);
  const tape = Math.floor(seeded(`${msg.id}-tape`)() * 4);

  return (
    <motion.article
      ref={ref}
      layoutId={`card-${msg.id}`}
      className={`sig-card ${fresh ? 'is-fresh' : ''}`}
      data-tape={tape}
      style={{ '--rot': `${rot}deg` }}
      initial={{ opacity: 0, y: 60, rotate: rot * 2.5, scale: 0.94 }}
      animate={inView ? { opacity: 1, y: 0, rotate: rot, scale: 1 } : undefined}
      whileHover={{ rotate: 0, y: -8, scale: 1.02, transition: { type: 'spring', stiffness: 260, damping: 18 } }}
      transition={{ type: 'spring', stiffness: 90, damping: 16, delay: (index % 3) * 0.08 }}
      onClick={() => {
        sound.flip();
        onOpen?.(msg);
      }}
      data-cursor="read"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen?.(msg)}
    >
      <span className="tape" aria-hidden="true">{fresh ? 'new!' : ''}</span>
      <TopicLabel topic={msg.topic} />
      {mine && <span className="sig-mine">yours</span>}
      <p className="sig-message" style={{ fontFamily: `'${msg.font || 'Caveat'}', cursive` }}>
        {msg.message}
      </p>
      <div className="sig-sign">
        <SignatureInk name={msg.name} font={msg.font} strokes={msg.strokes} play={inView} delay={0.25} />
        <span className="sig-name">{msg.name}</span>
      </div>
    </motion.article>
  );
}
