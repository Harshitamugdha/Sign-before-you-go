// Shared signature storage on Supabase (Postgres + realtime).
// Configure with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see .env.example and supabase/schema.sql).
// Without them the site falls back to saving signatures in the visitor's own browser.
import { createClient } from '@supabase/supabase-js';
import { normalizeTopic } from '../data/messages';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
export const isShared = Boolean(supabase);

const TABLE = 'signatures';
const COLUMNS = 'id,name,message,topic,font,strokes,created_at';

const fromRow = (r) => ({
  id: r.id,
  name: r.name,
  message: r.message,
  topic: normalizeTopic(r.topic),
  font: r.font,
  strokes: Array.isArray(r.strokes) && r.strokes.length ? r.strokes : undefined,
  createdAt: Date.parse(r.created_at),
});

// One decimal place is plenty for a 400 x 160 pad and keeps rows small.
const compact = (strokes) =>
  Array.isArray(strokes) && strokes.length ? strokes.map((s) => s.map((pt) => pt.map((v) => Math.round(v * 10) / 10))) : null;

export async function fetchSignatures() {
  const { data, error } = await supabase.from(TABLE).select(COLUMNS).order('created_at', { ascending: false }).limit(1000);
  if (error) throw error;
  return data.map(fromRow);
}

// The author keeps a random key in their browser; the database stores only its SHA-256,
// so only the person who signed a note can remove it from the site.
export async function hashKey(key) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function insertSignature(msg, ownerKey) {
  const { error } = await supabase.from(TABLE).insert({
    id: msg.id,
    name: msg.name,
    message: msg.message,
    topic: msg.topic,
    font: msg.font,
    strokes: compact(msg.strokes),
    owner_hash: ownerKey ? await hashKey(ownerKey) : null,
  });
  // 23505 = this id is already stored (a retry after a slow network): that counts as saved.
  if (error && error.code !== '23505') throw error;
}

export async function deleteSignature(id, ownerKey) {
  const { data, error } = await supabase.rpc('delete_signature', { p_id: id, p_key: ownerKey });
  if (error) throw error;
  return data === true;
}

export function subscribeSignatures({ onInsert, onDelete }) {
  const channel = supabase
    .channel('signatures-wall')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: TABLE }, (p) => onInsert(fromRow(p.new)))
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: TABLE }, (p) => onDelete(p.old?.id))
    .subscribe();
  return () => supabase.removeChannel(channel);
}
