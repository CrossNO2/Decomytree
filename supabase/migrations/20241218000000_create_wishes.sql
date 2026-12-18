-- Anonymous shared wishes. The browser only uses the public anon key; never use a service-role key client-side.
create extension if not exists pgcrypto;

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  ornament_type text not null,
  position_x double precision not null,
  position_y double precision not null,
  created_at timestamptz not null default now(),
  constraint wishes_message_length check (char_length(btrim(message)) between 1 and 500),
  constraint wishes_ornament_type check (ornament_type in ('star', 'bell', 'bauble', 'candy', 'mitten', 'snowflake', 'heart', 'gift')),
  constraint wishes_position_x_normalized check (position_x between 0 and 1),
  constraint wishes_position_y_normalized check (position_y between 0 and 1)
);

create index if not exists wishes_created_at_idx on public.wishes (created_at asc);
create index if not exists wishes_position_idx on public.wishes (position_x, position_y);

alter table public.wishes enable row level security;

revoke all on table public.wishes from public;
revoke all on table public.wishes from anon, authenticated;
grant select, insert on table public.wishes to anon, authenticated;

drop policy if exists "Anyone can read wishes" on public.wishes;
create policy "Anyone can read wishes"
  on public.wishes for select
to anon, authenticated
using (true);

drop policy if exists "Anyone can add wishes" on public.wishes;
create policy "Anyone can add wishes"
  on public.wishes for insert
to anon, authenticated
with check (true);

-- Realtime is restricted to INSERT events by the client subscription.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'wishes'
  ) then
    alter publication supabase_realtime add table public.wishes;
  end if;
end
$$;
