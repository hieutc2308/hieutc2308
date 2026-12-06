-- Apply only to the dedicated Toolbox project. Never put raw credentials in a migration.
create schema if not exists toolbox_private;
revoke all on schema toolbox_private from public, anon, authenticated, service_role;

create table if not exists toolbox_private.runtime_keys (
  purpose text not null check (purpose in ('catalog', 'pin_rate')),
  key_hash bytea not null check (octet_length(key_hash) = 32),
  primary key (purpose, key_hash)
);
alter table toolbox_private.runtime_keys enable row level security;
revoke all on toolbox_private.runtime_keys from public, anon, authenticated, service_role;

create or replace function toolbox_private.require_key(p_purpose text, p_token text)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_token is null or p_token !~ '^[a-f0-9]{64}$' or not exists (
    select 1 from toolbox_private.runtime_keys
    where purpose = p_purpose and key_hash = sha256(convert_to(p_token, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Runtime access denied';
  end if;
end;
$$;
revoke all on function toolbox_private.require_key(text, text) from public, anon, authenticated, service_role;

create or replace function public.toolbox_read_snapshot(p_scope text, p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_scope = 'public' then
    return (select public_snapshot from public.toolbox_snapshots where id = 1);
  elsif p_scope = 'shareable' then
    perform toolbox_private.require_key('catalog', p_token);
    return (select shareable_snapshot from public.toolbox_snapshots where id = 1);
  end if;
  raise invalid_parameter_value using message = 'Unknown snapshot scope';
end;
$$;

create or replace function public.toolbox_check_invitation(p_email text, p_token text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform toolbox_private.require_key('catalog', p_token);
  return exists (
    select 1 from public.toolbox_ai_members
    where email = lower(btrim(p_email)) and active
  );
end;
$$;

create or replace function public.toolbox_check_member_session(
  p_token text, p_session_id uuid, p_user_id uuid, p_email text, p_client_id uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform toolbox_private.require_key('catalog', p_token);
  return public.toolbox_has_active_member_session(p_session_id, p_user_id, p_email, p_client_id);
end;
$$;

-- Each feature has its own global and per-client buckets. Only this function can
-- write counters for this credential. It does not read or write catalog data.
create or replace function public.consume_runtime_pin_attempt(p_token text, p_area text, p_identity text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_window bigint := floor(extract(epoch from clock_timestamp()) / 600);
  global_key text := p_area || ':global';
  client_key text := p_area || ':' || p_identity;
  global_window bigint;
  global_hits integer;
  allowed boolean;
begin
  perform toolbox_private.require_key('pin_rate', p_token);
  if p_area is null or p_area not in ('toolbox', 'places') or p_identity is null or p_identity !~ '^[a-f0-9]{64}$' then
    return false;
  end if;

  insert into public.toolbox_pin_limits (key, window_id, hits)
  values (global_key, current_window, 0) on conflict (key) do nothing;
  select window_id, hits into global_window, global_hits
  from public.toolbox_pin_limits where key = global_key for update;
  current_window := greatest(global_window, floor(extract(epoch from clock_timestamp()) / 600)::bigint);
  if global_window = current_window and global_hits >= 100 then return false; end if;
  if global_window < current_window then
    delete from public.toolbox_pin_limits
    where starts_with(key, p_area || ':') and key <> global_key and window_id < current_window - 6;
  end if;

  insert into public.toolbox_pin_limits as limits (key, window_id, hits)
  values (client_key, current_window, 1)
  on conflict (key) do update set
    hits = case when limits.window_id = current_window then limits.hits + 1 else 1 end,
    window_id = current_window
  where limits.window_id < current_window or (limits.window_id = current_window and limits.hits < 5)
  returning true into allowed;
  if allowed is not true then return false; end if;

  update public.toolbox_pin_limits
    set hits = case when window_id = current_window then hits + 1 else 1 end,
        window_id = current_window
  where key = global_key;
  return true;
end;
$$;

revoke all on function public.toolbox_read_snapshot(text, text),
  public.toolbox_check_invitation(text, text),
  public.toolbox_check_member_session(text, uuid, uuid, text, uuid),
  public.consume_runtime_pin_attempt(text, text, text)
  from public, anon, authenticated, service_role;

grant execute on function public.toolbox_read_snapshot(text, text),
  public.toolbox_check_invitation(text, text),
  public.toolbox_check_member_session(text, uuid, uuid, text, uuid),
  public.consume_runtime_pin_attempt(text, text, text) to anon;
