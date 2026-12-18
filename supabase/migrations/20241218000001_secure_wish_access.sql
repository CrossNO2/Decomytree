-- Secure anonymous access redesign.
-- Apply after 20241218000000_create_wishes.sql. This migration is intentionally not run by the application.
-- The owner token hash below corresponds to a one-time generated raw token shared out-of-band with the owner.

begin;

create extension if not exists pgcrypto;

-- Keep access credentials separate from the content table. No client role receives table access.
-- Sender tokens live for 90 days; the owner token lives for 365 days. Setting expires_at to now() revokes either token.
create table if not exists public.wish_access_tokens (
  wish_id uuid primary key references public.wishes(id) on delete cascade,
  access_token_hash bytea not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '90 days'),
  constraint wish_access_tokens_expiry check (expires_at > created_at)
);

create table if not exists public.owner_access_tokens (
  id boolean primary key default true check (id = true),
  owner_token_hash bytea not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '365 days'),
  constraint owner_access_tokens_expiry check (expires_at > created_at)
);

-- Metadata is safe to expose and is the only table used for public realtime events.
create table if not exists public.wish_metadata (
  id uuid primary key references public.wishes(id) on delete cascade,
  ornament_type text not null,
  position_x double precision not null,
  position_y double precision not null,
  created_at timestamptz not null,
  constraint wish_metadata_ornament_type check (ornament_type in ('star', 'bell', 'bauble', 'candy', 'mitten', 'snowflake', 'heart', 'gift')),
  constraint wish_metadata_position_x_normalized check (position_x between 0 and 1),
  constraint wish_metadata_position_y_normalized check (position_y between 0 and 1)
);

create index if not exists wish_metadata_created_at_idx on public.wish_metadata (created_at asc);

-- Existing records remain available to the owner. Their old senders cannot be retroactively
-- given a token because no raw token existed before this migration; generated legacy hashes
-- receive the same 90-day default lifetime from migration time.
insert into public.wish_metadata (id, ornament_type, position_x, position_y, created_at)
select w.id, w.ornament_type, w.position_x, w.position_y, w.created_at
from public.wishes as w
on conflict (id) do nothing;

insert into public.wish_access_tokens (wish_id, access_token_hash, expires_at)
select w.id, extensions.digest(convert_to(encode(extensions.gen_random_bytes(32), 'hex'), 'utf8'), 'sha256'), now() + interval '90 days'
from public.wishes as w
on conflict (wish_id) do nothing;

insert into public.owner_access_tokens (id, owner_token_hash, expires_at)
values (true, decode('a1e76b8ab9120fc86afacfba6af6c224c350ff2eb5976f43b6411ca8e435b5de', 'hex'), now() + interval '365 days')
on conflict (id) do nothing;

-- Remove all direct content-table access. SECURITY DEFINER RPCs below are the only content path.
alter table public.wishes enable row level security;
revoke all on table public.wishes from public, anon, authenticated;
drop policy if exists "Anyone can read wishes" on public.wishes;
drop policy if exists "Anyone can add wishes" on public.wishes;

alter table public.wish_access_tokens enable row level security;
alter table public.owner_access_tokens enable row level security;
revoke all on table public.wish_access_tokens from public, anon, authenticated;
revoke all on table public.owner_access_tokens from public, anon, authenticated;

-- Metadata contains no message or credential material. It can support the ornament tree and
-- Postgres Changes without exposing content.
alter table public.wish_metadata enable row level security;
revoke all on table public.wish_metadata from public, anon, authenticated;
grant select on table public.wish_metadata to anon, authenticated;
drop policy if exists "Anyone can read wish metadata" on public.wish_metadata;
create policy "Anyone can read wish metadata"
  on public.wish_metadata for select
to anon, authenticated
using (true);

create or replace function public.list_wish_metadata()
returns table (
  id uuid,
  ornament_type text,
  position_x double precision,
  position_y double precision,
  created_at timestamptz
)
language sql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select m.id, m.ornament_type, m.position_x, m.position_y, m.created_at
  from public.wish_metadata as m
  order by m.created_at asc, m.id asc
$$;

create or replace function public.insert_wish(
  p_message text,
  p_ornament_type text
)
returns table (
  id uuid,
  ornament_type text,
  position_x double precision,
  position_y double precision,
  created_at timestamptz,
  access_token text
)
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_message text := btrim(p_message);
  v_id uuid;
  v_created_at timestamptz;
  v_position_x double precision := least(0.82, greatest(0.18, 0.2 + random() * 0.6));
  v_position_y double precision := least(0.78, greatest(0.24, 0.24 + random() * 0.54));
  v_access_token text := translate(encode(extensions.gen_random_bytes(32), 'base64'), E'+/=', '-_');
begin
  if v_message is null or char_length(v_message) = 0 or char_length(v_message) > 500 then
    raise exception using errcode = '22023', message = 'Wish message must contain 1 to 500 characters';
  end if;
  if p_ornament_type not in ('star', 'bell', 'bauble', 'candy', 'mitten', 'snowflake', 'heart', 'gift') then
    raise exception using errcode = '22023', message = 'Invalid ornament type';
  end if;

  insert into public.wishes (message, ornament_type, position_x, position_y)
  values (v_message, p_ornament_type, v_position_x, v_position_y)
  returning wishes.id, wishes.created_at into v_id, v_created_at;

  insert into public.wish_access_tokens (wish_id, access_token_hash)
  values (v_id, extensions.digest(convert_to(v_access_token, 'utf8'), 'sha256'));

  insert into public.wish_metadata (id, ornament_type, position_x, position_y, created_at)
  values (v_id, p_ornament_type, v_position_x, v_position_y, v_created_at);

  return query select v_id, p_ornament_type, v_position_x, v_position_y, v_created_at, v_access_token;
end;
$$;

create or replace function public.get_own_wish(
  p_wish_id uuid,
  p_access_token text
)
returns table (
  id uuid,
  message text,
  ornament_type text,
  position_x double precision,
  position_y double precision,
  created_at timestamptz
)
language sql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select w.id, w.message, w.ornament_type, w.position_x, w.position_y, w.created_at
  from public.wishes as w
  join public.wish_access_tokens as a on a.wish_id = w.id
  where w.id = p_wish_id
    and p_access_token is not null
    and char_length(p_access_token) between 20 and 200
    and a.expires_at > now()
    and a.access_token_hash = extensions.digest(convert_to(btrim(p_access_token), 'utf8'), 'sha256')
$$;

create or replace function public.get_owner_wishes(
  p_owner_token text
)
returns table (
  id uuid,
  message text,
  ornament_type text,
  position_x double precision,
  position_y double precision,
  created_at timestamptz
)
language sql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select w.id, w.message, w.ornament_type, w.position_x, w.position_y, w.created_at
  from public.wishes as w
  join public.owner_access_tokens as o on o.id = true
  where p_owner_token is not null
    and char_length(p_owner_token) between 20 and 200
    and o.expires_at > now()
    and o.owner_token_hash = extensions.digest(convert_to(btrim(p_owner_token), 'utf8'), 'sha256')
  order by w.created_at asc, w.id asc
$$;

revoke all on function public.list_wish_metadata() from public, anon, authenticated;
revoke all on function public.insert_wish(text, text) from public, anon, authenticated;
revoke all on function public.get_own_wish(uuid, text) from public, anon, authenticated;
revoke all on function public.get_owner_wishes(text) from public, anon, authenticated;
grant execute on function public.list_wish_metadata() to anon, authenticated;
grant execute on function public.insert_wish(text, text) to anon, authenticated;
grant execute on function public.get_own_wish(uuid, text) to anon, authenticated;
grant execute on function public.get_owner_wishes(text) to anon, authenticated;

-- The old wishes publication could include message payloads. Remove it and publish only metadata.
do $$
begin
  if exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'wishes'
  ) then
    alter publication supabase_realtime drop table public.wishes;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'wish_metadata'
  ) then
    alter publication supabase_realtime add table public.wish_metadata;
  end if;
end
$$;

commit;
