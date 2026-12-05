-- Apply only to the dedicated Toolbox project.
create table if not exists public.toolbox_snapshots (
  id smallint primary key check (id = 1),
  publish_id uuid not null default gen_random_uuid(),
  public_snapshot jsonb not null,
  shareable_snapshot jsonb not null
);

create table if not exists public.toolbox_ai_members (
  email text primary key check (email = lower(btrim(email)) and email <> ''),
  active boolean not null default true
);

create table if not exists public.toolbox_oauth_settings (
  id smallint primary key check (id = 1),
  resource_audience text not null check (resource_audience ~ '^https://[^/]+/api/toolbox/mcp$')
);

create table if not exists public.toolbox_pin_limits (
  key text primary key,
  window_id bigint not null,
  hits integer not null check (hits >= 0)
);

alter table public.toolbox_snapshots enable row level security;
alter table public.toolbox_ai_members enable row level security;
alter table public.toolbox_oauth_settings enable row level security;
alter table public.toolbox_pin_limits enable row level security;

revoke all on table public.toolbox_snapshots, public.toolbox_ai_members,
  public.toolbox_oauth_settings, public.toolbox_pin_limits from public, anon, authenticated;
grant select on table public.toolbox_snapshots to service_role;
grant select on table public.toolbox_ai_members to service_role;
grant select, insert, update, delete on table public.toolbox_pin_limits to service_role;

-- Refuse to overwrite a newer publication captured while reading Notion.
create or replace function public.toolbox_publish_snapshots(
  p_expected_publish_id uuid, p_public_snapshot jsonb, p_shareable_snapshot jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_expected_publish_id is null then
    insert into public.toolbox_snapshots (id, public_snapshot, shareable_snapshot)
    values (1, p_public_snapshot, p_shareable_snapshot)
    on conflict (id) do nothing;
  else
    update public.toolbox_snapshots set
      publish_id = gen_random_uuid(),
      public_snapshot = p_public_snapshot,
      shareable_snapshot = p_shareable_snapshot
    where id = 1 and publish_id = p_expected_publish_id;
  end if;
  return found;
end;
$$;

revoke all on function public.toolbox_publish_snapshots(uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.toolbox_publish_snapshots(uuid, jsonb, jsonb) to service_role;

-- Lock the global row first, then admit at most five attempts per source and
-- one hundred project-wide in each ten-minute window across server instances.
create or replace function public.toolbox_consume_pin_attempt(p_key text)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  current_window bigint := floor(extract(epoch from clock_timestamp()) / 600);
  global_window bigint;
  global_hits integer;
  allowed boolean;
begin
  if p_key is null or p_key !~ '^[a-f0-9]{64}$' then return false; end if;

  insert into public.toolbox_pin_limits (key, window_id, hits)
  values ('global', current_window, 0) on conflict (key) do nothing;

  select window_id, hits into global_window, global_hits
    from public.toolbox_pin_limits where key = 'global' for update;
  current_window := greatest(global_window, floor(extract(epoch from clock_timestamp()) / 600)::bigint);
  if global_window = current_window and global_hits >= 100 then return false; end if;
  if global_window < current_window then
    delete from public.toolbox_pin_limits where key <> 'global' and window_id < current_window - 6;
  end if;

  insert into public.toolbox_pin_limits as limits (key, window_id, hits)
  values (p_key, current_window, 1)
  on conflict (key) do update set
    hits = case when limits.window_id = current_window then limits.hits + 1 else 1 end,
    window_id = current_window
  where limits.window_id < current_window or (limits.window_id = current_window and limits.hits < 5)
  returning true into allowed;
  if allowed is not true then return false; end if;

  update public.toolbox_pin_limits set
    hits = case when window_id = current_window then hits + 1 else 1 end,
    window_id = current_window
  where key = 'global';
  return true;
end;
$$;

revoke all on function public.toolbox_consume_pin_attempt(text) from public, anon, authenticated;
grant execute on function public.toolbox_consume_pin_attempt(text) to service_role;

-- A signed access token can outlive the session that issued it. Check the
-- live Auth session and the catalog invitation together on each protected read.
create or replace function public.toolbox_has_active_member_session(
  p_session_id uuid, p_user_id uuid, p_email text, p_client_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from auth.sessions as session
    join public.toolbox_ai_members as member on member.email = p_email and member.active
    where session.id = p_session_id and session.user_id = p_user_id
      and session.oauth_client_id is not distinct from p_client_id
  );
$$;

revoke all on function public.toolbox_has_active_member_session(uuid, uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.toolbox_has_active_member_session(uuid, uuid, text, uuid) to service_role;

-- Configure the audience singleton, then enable this function as the Supabase
-- Custom Access Token hook. Direct email-OTP sessions retain their usual claims.
create or replace function public.toolbox_custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  resource text;
  claims jsonb := event->'claims';
begin
  if coalesce(event->>'client_id', claims->>'client_id', '') = '' then return event; end if;

  select resource_audience into resource from public.toolbox_oauth_settings where id = 1;
  if resource is null then return event; end if;

  claims := claims || jsonb_build_object('aud', resource, 'toolbox_scope', 'catalog:read');
  return jsonb_set(event, '{claims}', claims);
end;
$$;

revoke all on function public.toolbox_custom_access_token_hook(jsonb) from public, anon, authenticated;
grant execute on function public.toolbox_custom_access_token_hook(jsonb) to supabase_auth_admin;
