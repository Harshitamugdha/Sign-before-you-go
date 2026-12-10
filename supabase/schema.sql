-- Sign Before You Go: shared signature wall.
-- Run this once in your Supabase project: Dashboard > SQL Editor > New query > paste > Run.

create table if not exists public.signatures (
  id          uuid primary key,
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(btrim(name)) between 1 and 28),
  message     text not null check (char_length(btrim(message)) between 3 and 180),
  topic       text not null check (topic in ('classes', 'people', 'moments')),
  font        text not null check (font in ('Caveat', 'Reenie Beanie', 'Nothing You Could Do', 'La Belle Aurore')),
  strokes     jsonb check (strokes is null or (jsonb_typeof(strokes) = 'array' and pg_column_size(strokes) < 60000)),
  owner_hash  text check (owner_hash is null or owner_hash ~ '^[0-9a-f]{64}

create index if not exists signatures_created_at_idx on public.signatures (created_at desc);

-- Anyone with the site can read the wall and add a note. Nobody can edit notes, and only a note's
-- author can delete it (see delete_signature below). You can remove any note yourself in
-- Dashboard > Table Editor > signatures.
alter table public.signatures enable row level security;

drop policy if exists "wall is public" on public.signatures;
create policy "wall is public" on public.signatures
  for select to anon, authenticated using (true);

drop policy if exists "anyone can sign" on public.signatures;
create policy "anyone can sign" on public.signatures
  for insert to anon, authenticated with check (created_at > now() - interval '1 minute');

-- The author's browser keeps a random key; the table stores only its SHA-256 (owner_hash).
-- This function deletes a note only when the matching key is given.
create or replace function public.delete_signature(p_id uuid, p_key text)
returns boolean
language plpgsql
security definer
set search_path = public
as $
declare
  removed int;
begin
  if p_key is null or char_length(p_key) < 32 then
    return false;
  end if;
  delete from public.signatures
   where id = p_id
     and owner_hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex');
  get diagnostics removed = row_count;
  return removed > 0;
end;
$;

revoke all on function public.delete_signature(uuid, text) from public;
grant execute on function public.delete_signature(uuid, text) to anon, authenticated;

-- Live updates: new notes appear on everyone's screen without a refresh.
do $$
begin
  alter publication supabase_realtime add table public.signatures;
exception when duplicate_object then null;
end $$;
)
);

-- for projects created with an earlier version of this file
alter table public.signatures add column if not exists owner_hash text
  check (owner_hash is null or owner_hash ~ '^[0-9a-f]{64}

create index if not exists signatures_created_at_idx on public.signatures (created_at desc);

-- Anyone with the site can read the wall and add a note. Nobody can edit or delete from the site:
-- remove unwanted notes yourself in Dashboard > Table Editor > signatures.
alter table public.signatures enable row level security;

drop policy if exists "wall is public" on public.signatures;
create policy "wall is public" on public.signatures
  for select to anon, authenticated using (true);

drop policy if exists "anyone can sign" on public.signatures;
create policy "anyone can sign" on public.signatures
  for insert to anon, authenticated with check (created_at > now() - interval '1 minute');

-- Live updates: new notes appear on everyone's screen without a refresh.
do $$
begin
  alter publication supabase_realtime add table public.signatures;
exception when duplicate_object then null;
end $$;
);

create index if not exists signatures_created_at_idx on public.signatures (created_at desc);

-- Anyone with the site can read the wall and add a note. Nobody can edit or delete from the site:
-- remove unwanted notes yourself in Dashboard > Table Editor > signatures.
alter table public.signatures enable row level security;

drop policy if exists "wall is public" on public.signatures;
create policy "wall is public" on public.signatures
  for select to anon, authenticated using (true);

drop policy if exists "anyone can sign" on public.signatures;
create policy "anyone can sign" on public.signatures
  for insert to anon, authenticated with check (created_at > now() - interval '1 minute');

-- Live updates: new notes appear on everyone's screen without a refresh.
do $$
begin
  alter publication supabase_realtime add table public.signatures;
exception when duplicate_object then null;
end $$;
