-- Apply only to the existing Saved Places project. Never put a raw credential here.
create schema if not exists places_private;
revoke all on schema places_private from public, anon, authenticated, service_role;

create table if not exists places_private.runtime_keys (
  key_hash bytea primary key check (octet_length(key_hash) = 32)
);
alter table places_private.runtime_keys enable row level security;
revoke all on places_private.runtime_keys from public, anon, authenticated, service_role;

alter table public.places enable row level security;
revoke all on public.places from public, anon, authenticated;

-- Keep the legacy endpoint available to administrative jobs only.
revoke all on function public.match_places(public.vector, integer) from public, anon, authenticated;
grant execute on function public.match_places(public.vector, integer) to service_role;

do $setup$
begin
  if to_regprocedure('public.truncate_places()') is not null then
    revoke all on function public.truncate_places() from public, anon, authenticated;
    grant execute on function public.truncate_places() to service_role;
  end if;
end;
$setup$;

create or replace function public.places_runtime_match(p_token text, query_embedding jsonb, match_count integer)
returns table (name text, list_name text, note text, google_maps_url text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_token is null or p_token !~ '^[a-f0-9]{64}$' or not exists (
    select 1 from places_private.runtime_keys
    where key_hash = sha256(convert_to(p_token, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Runtime access denied';
  end if;

  return query select p.name::text, p.list_name::text, p.note::text, p.google_maps_url::text
  from public.places p
  order by p.embedding operator(public.<=>) query_embedding::text::public.vector
  limit least(greatest(coalesce(match_count, 30), 1), 80);
end;
$$;

revoke all on function public.places_runtime_match(text, jsonb, integer) from public, anon, authenticated, service_role;
grant execute on function public.places_runtime_match(text, jsonb, integer) to anon;
