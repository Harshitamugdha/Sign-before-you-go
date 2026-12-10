import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import SignatureInk from './SignatureInk';
import { TopicLabel } from './SignatureCard';
import { Trash, X } from '@phosphor-icons/react';
import { lockScroll } from '../lib/scroll';

function RemoveNote({ id, onRemove }) {
  const [step, setStep] = useState('idle'); // idle | confirm | busy | failed
  if (step === 'idle' || step === 'failed') {
    return (
      <div className="sig-remove">
        <button type="button" className="sig-remove-btn" onClick={() => setStep('confirm')}>
          <Trash size={14} weight="bold" /> Remove my note
        </button>
        {step === 'failed' && <span className="sig-remove-msg">Couldn't remove it. Check your connection and try again.</span>}
      </div>
    );
  }
  return (
    <div className="sig-remove" role="group" aria-label="Confirm removal">
      <span className="sig-remove-msg">Remove it from the wall for everyone?</span>
      <button
        type="button"
        className="sig-remove-btn danger"
        disabled={step === 'busy'}
        onClick={async () => {
          setStep('busy');
          const ok = await onRemove(id);
          if (!ok) setStep('failed');
        }}
      >
        {step === 'busy' ? 'Removing…' : 'Yes, remove'}
      </button>
      <button type="button" className="sig-remove-btn" disabled={step === 'busy'} onClick={() => setStep('idle')}>
        Keep it
      </button>
    </div>
  );
}

export default function SignatureModal({ msg, onClose, canRemove = false, onRemove }) {
  useEffect(() => {
    if (!msg) return undefined;
    lockScroll(true);
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', onKey);
    };
  }, [msg, onClose]);

  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          className="sig-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.article
            layoutId={`card-${msg.id}`}
            className="sig-card sig-modal"
            onClick={(e) => e.stopPropagation()}
            transition={{ type: 'spring', stiffness: 160, damping: 22 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Message from ${msg.name}`}
          >
            <span className="tape" aria-hidden="true" />
            <TopicLabel topic={msg.topic} />
            <motion.p
              className="sig-message"
              style={{ fontFamily: `'${msg.font || 'Caveat'}', cursive` }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.2 } }}
            >
              {msg.message}
            </motion.p>
            <div className="sig-sign">
              <SignatureInk name={msg.name} font={msg.font} strokes={msg.strokes} play delay={0.35} duration={2} />
              <span className="sig-name">{msg.name}</span>
            </div>
            {canRemove && onRemove && <RemoveNote key={msg.id} id={msg.id} onRemove={onRemove} />}
            <button className="sig-modal-close" onClick={onClose} aria-label="Close">
              <X size={16} weight="bold" />
            </button>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
