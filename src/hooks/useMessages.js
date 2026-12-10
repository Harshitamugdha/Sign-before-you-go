import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { normalizeTopic, SEED_MESSAGES } from '../data/messages';
import { fetchSignatures, insertSignature, isShared, subscribeSignatures } from '../lib/backend';

const LOCAL_KEY = 'sbyg.messages'; // browser-only wall (no backend configured), and older visits
const PENDING_KEY = 'sbyg.pending'; // signed here, not yet confirmed by the shared wall
const SEED_UNTIL = 6; // example notes fill the wall until this many real ones exist

const read = (k) => {
  try {
    const v = JSON.parse(localStorage.getItem(k) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
const write = (k, v) => {
  try {
    if (v.length) localStorage.setItem(k, JSON.stringify(v));
    else localStorage.removeItem(k);
  } catch {
    /* storage blocked: keep in memory */
  }
};

const uuid = () =>
  crypto.randomUUID?.() ??
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
const isUuid = (id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

const clean = (m) => ({ ...m, topic: normalizeTopic(m.topic) });

// Notes signed in this browser before the shared wall existed move into the upload queue once.
function initialPending() {
  if (!isShared) return [];
  const legacy = read(LOCAL_KEY).map((m) => ({ ...m, id: isUuid(m.id) ? m.id : uuid() }));
  const pending = [...read(PENDING_KEY), ...legacy];
  write(PENDING_KEY, pending);
  write(LOCAL_KEY, []);
  return pending;
}

/**
 * The wall's notes, newest first.
 * Shared mode (Supabase configured): everyone sees everyone's notes, live.
 * Local mode: notes stay in this browser only.
 */
export default function useMessages() {
  const [remote, setRemote] = useState([]);
  const [pending, setPending] = useState(initialPending);
  const [local, setLocal] = useState(() => (isShared ? [] : read(LOCAL_KEY)));
  const [status, setStatus] = useState(isShared ? 'loading' : 'local');
  const pendingRef = useRef(pending);
  pendingRef.current = pending;

  const upsertRemote = useCallback((msg) => {
    setRemote((prev) => (prev.some((m) => m.id === msg.id) ? prev : [msg, ...prev].sort((a, b) => b.createdAt - a.createdAt)));
  }, []);

  const dropPending = useCallback((id) => {
    setPending((prev) => {
      const next = prev.filter((m) => m.id !== id);
      write(PENDING_KEY, next);
      return next;
    });
  }, []);

  const upload = useCallback(
    async (msg) => {
      try {
        await insertSignature(msg);
        upsertRemote(msg);
        dropPending(msg.id);
        return true;
      } catch {
        return false; // stays queued and is retried on the next visit or when the tab comes back
      }
    },
    [upsertRemote, dropPending]
  );

  // Shared mode: load, subscribe, and flush anything queued in this browser.
  useEffect(() => {
    if (!isShared) return undefined;
    let alive = true;
    const load = async () => {
      try {
        const rows = await fetchSignatures();
        if (!alive) return;
        setRemote(rows);
        setStatus('live');
        pendingRef.current.forEach((m) => upload(m));
      } catch {
        if (alive) setStatus('offline');
      }
    };
    load();
    const unsubscribe = subscribeSignatures({
      onInsert: (m) => upsertRemote(m),
      onDelete: (id) => id && setRemote((prev) => prev.filter((m) => m.id !== id)),
    });
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      unsubscribe();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [upload, upsertRemote]);

  // Local mode: persist.
  useEffect(() => {
    if (!isShared) write(LOCAL_KEY, local);
  }, [local]);

  const addMessage = useCallback(
    (entry) => {
      const msg = { id: uuid(), createdAt: Date.now(), ...entry };
      if (!isShared) {
        setLocal((prev) => [msg, ...prev]);
        return msg;
      }
      setPending((prev) => {
        const next = [msg, ...prev];
        write(PENDING_KEY, next);
        return next;
      });
      upload(msg);
      return msg;
    },
    [upload]
  );

  const messages = useMemo(() => {
    const seen = new Set();
    const real = [...pending, ...remote, ...local].filter((m) => (seen.has(m.id) ? false : seen.add(m.id))).map(clean);
    return real.length < SEED_UNTIL ? [...real, ...SEED_MESSAGES] : real;
  }, [pending, remote, local]);

  return { messages, addMessage, status, pendingCount: pending.length };
}
