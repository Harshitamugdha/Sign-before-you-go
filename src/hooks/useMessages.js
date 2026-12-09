import { useCallback, useEffect, useState } from 'react';
import { SEED_MESSAGES } from '../data/messages';

const KEY = 'sbyg.messages';

const readStored = () => {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// Seeds + visitor signatures (newest first). Swap localStorage for an API later.
export default function useMessages() {
  const [stored, setStored] = useState(readStored);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(stored));
    } catch {
      /* storage full or blocked: keep in memory */
    }
  }, [stored]);

  const addMessage = useCallback((entry) => {
    const msg = {
      id: `you-${Date.now().toString(36)}`,
      createdAt: Date.now(),
      ...entry,
    };
    setStored((prev) => [msg, ...prev]);
    return msg;
  }, []);

  const removeMessage = useCallback((id) => {
    setStored((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return { messages: [...stored, ...SEED_MESSAGES], addMessage, removeMessage, ownCount: stored.length };
}
