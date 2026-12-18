-- Preserve legacy ornament values while returning the current frontend keys.
-- Apply after 20241218000001_secure_wish_access.sql. This migration is intentionally not run by the app.

begin;

-- Existing production databases may have either the legacy-only constraint from the
-- original schema or the current-only constraint from the first migration. Both sets
-- are valid storage values so existing records are preserved without rewriting data.
alter table public.wishes drop constraint if exists wishes_ornament_type_check;
alter table public.wishes
  add constraint wishes_ornament_type_check check (
    ornament_type in (
      'star', 'bell', 'bauble', 'candy', 'mitten', 'snowflake', 'heart', 'gift',
      'stocking', 'letter', 'lantern', 'candy-cane'
    )
  );

alter table public.wish_metadata drop constraint if exists wish_metadata_ornament_type;
alter table public.wish_metadata
  add constraint wish_metadata_ornament_type check (
    ornament_type in (
      'star', 'bell', 'bauble', 'candy', 'mitten', 'snowflake', 'heart', 'gift',
      'stocking', 'letter', 'lantern', 'candy-cane'
    )
  );

-- Keep the storage representation lossless, but expose only canonical values to the UI.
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
  select
    m.id,
    case m.ornament_type
      when 'stocking' then 'mitten'
      when 'letter' then 'heart'
      when 'lantern' then 'gift'
      when 'candy-cane' then 'candy'
      else m.ornament_type
    end as ornament_type,
    m.position_x,
    m.position_y,
    m.created_at
  from public.wish_metadata as m
  order by m.created_at asc, m.id asc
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
  select
    w.id,
    w.message,
    case w.ornament_type
      when 'stocking' then 'mitten'
      when 'letter' then 'heart'
      when 'lantern' then 'gift'
      when 'candy-cane' then 'candy'
      else w.ornament_type
    end as ornament_type,
    w.position_x,
    w.position_y,
    w.created_at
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
  select
    w.id,
    w.message,
    case w.ornament_type
      when 'stocking' then 'mitten'
      when 'letter' then 'heart'
      when 'lantern' then 'gift'
      when 'candy-cane' then 'candy'
      else w.ornament_type
    end as ornament_type,
    w.position_x,
    w.position_y,
    w.created_at
  from public.wishes as w
  join public.owner_access_tokens as o on o.id = true
  where p_owner_token is not null
    and char_length(p_owner_token) between 20 and 200
    and o.expires_at > now()
    and o.owner_token_hash = extensions.digest(convert_to(btrim(p_owner_token), 'utf8'), 'sha256')
  order by w.created_at asc, w.id asc
$$;

-- CREATE OR REPLACE preserves the hardened function privileges from the prior migration.
-- Reassert them here for idempotent deployments where grants were changed manually.
revoke all on function public.list_wish_metadata() from public, anon, authenticated;
revoke all on function public.get_own_wish(uuid, text) from public, anon, authenticated;
revoke all on function public.get_owner_wishes(text) from public, anon, authenticated;
grant execute on function public.list_wish_metadata() to anon, authenticated;
grant execute on function public.get_own_wish(uuid, text) to anon, authenticated;
grant execute on function public.get_owner_wishes(text) to anon, authenticated;

commit;
