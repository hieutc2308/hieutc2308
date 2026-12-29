-- Requires 001_runtime_access.sql. Keep source rows and the serving view private.
create table places_private.import_runs (
  batch_id text primary key, completed_at timestamptz not null, metadata jsonb not null
);
create table places_private.source_lists (
  batch_id text references places_private.import_runs, name text, entry_count integer not null,
  primary key(batch_id, name)
);
create table places_private.places (
  id text primary key, batch_id text not null references places_private.import_runs,
  doc jsonb not null, city text not null, district text not null, category text not null,
  lists text not null, search text not null, blocked boolean not null
);
create table places_private.source_entries (
  batch_id text references places_private.import_runs,
  place_id text references places_private.places on delete cascade, entry jsonb not null
);
create table places_private.place_lists (
  place_id text references places_private.places on delete cascade, name text, primary key(place_id,name)
);
create table places_private.place_enrichment (
  place_id text primary key references places_private.places on delete cascade, data jsonb not null
);
create table places_private.place_sources (
  place_id text references places_private.places on delete cascade, data jsonb not null
);
create table places_private.place_overrides (
  place_id text references places_private.places on delete cascade, data jsonb not null
);
create index planner_city on places_private.places(city) where not blocked;
create index planner_sources on places_private.source_entries(place_id);
revoke all on all tables in schema places_private from public, anon, authenticated, service_role;

-- The caller supplies a separately verified deletion list. Missing rows alone never authorize deletion.
create function public.places_publish(snapshot jsonb, confirmed_removed text[] default '{}')
returns integer language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := snapshot->'meta';
  batch text := meta->>'batch_id';
  finished timestamptz := (meta->>'completed_at')::timestamptz;
  missing text[];
  total int;
begin
  lock table places_private.import_runs in exclusive mode;
  if exists(select 1 from places_private.import_runs where batch_id=batch) then return 0; end if;
  if meta->>'status' is distinct from 'complete' or coalesce(jsonb_array_length(snapshot->'rows'),0) < 1
     or meta->'errors_json' is distinct from '[]'::jsonb
     or exists(select 1 from places_private.import_runs where completed_at >= finished)
  then raise exception 'Invalid or stale snapshot'; end if;
  create temporary table incoming on commit drop as
    select * from jsonb_to_recordset(snapshot->'rows') as r(id text, doc jsonb, city text, district text,
      category text, list text, search text, blocked boolean, entries jsonb, enrichment jsonb, sources jsonb, overrides jsonb);
  select count(*) into total from pg_temp.incoming;
  if exists(select 1 from pg_temp.incoming where id like 'fixture-%' and current_setting('places.test',true) is distinct from 'on')
  then raise exception 'Fixture import denied'; end if;
  if exists(select 1 from pg_temp.incoming where doc->>'id' is distinct from id or coalesce(jsonb_array_length(entries),0)=0)
    or (select sum(jsonb_array_length(entries)) from pg_temp.incoming) is distinct from (meta->>'entry_count')::int
  then raise exception 'Incomplete membership data'; end if;
  select coalesce(array_agg(id), '{}') into missing from places_private.places p
    where not exists(select 1 from pg_temp.incoming n where n.id=p.id);
  if confirmed_removed is null or not (missing <@ confirmed_removed and confirmed_removed <@ missing)
  then raise exception 'Unconfirmed removals'; end if;
  if exists(select 1 from places_private.import_runs r, lateral jsonb_object_keys(r.metadata->'list_counts_json') k
    where r.completed_at=(select max(completed_at) from places_private.import_runs)
    and not (meta->'list_counts_json' ? k))
  then raise exception 'Missing list, include verified empty lists'; end if;
  insert into places_private.import_runs values(batch,finished,meta);
  insert into places_private.source_lists select batch,key,value::integer from jsonb_each_text(meta->'list_counts_json');
  delete from places_private.places where id=any(missing);
  insert into places_private.places select id,batch,doc,city,district,category,list,search,blocked from pg_temp.incoming
    on conflict(id) do update set batch_id=excluded.batch_id, doc=excluded.doc, city=excluded.city,
      district=excluded.district, category=excluded.category, lists=excluded.lists, search=excluded.search, blocked=excluded.blocked;
  insert into places_private.source_entries select batch,id,e from pg_temp.incoming, lateral jsonb_array_elements(entries) e;
  delete from places_private.place_lists;
  insert into places_private.place_lists select distinct id,e->>'list_name' from pg_temp.incoming, lateral jsonb_array_elements(entries) e;
  delete from places_private.place_enrichment;
  insert into places_private.place_enrichment select id,enrichment from pg_temp.incoming;
  delete from places_private.place_sources;
  insert into places_private.place_sources select id,e from pg_temp.incoming, lateral jsonb_array_elements(sources) e;
  delete from places_private.place_overrides;
  insert into places_private.place_overrides select id,e from pg_temp.incoming, lateral jsonb_array_elements(overrides) e;
  drop table pg_temp.incoming;
  return total;
end $$;
revoke all on function public.places_publish(jsonb,text[]) from public,anon,authenticated;
grant execute on function public.places_publish(jsonb,text[]) to service_role;

-- Use the previously served real inventory until the first complete Sheets snapshot.
create function places_private.fold(value text) returns text language sql immutable set search_path = '' as $$
  select trim(regexp_replace(translate(lower(value),
    'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ',
    repeat('a',17)||repeat('e',11)||repeat('i',5)||repeat('o',17)||repeat('u',11)||repeat('y',5)||'d'),
    '[^a-z0-9]+',' ','g'))
$$;
create view places_private.planner_places as
select id,doc,city,district,category,lists,search from places_private.places
where not blocked and coalesce(doc->>'business_status','') not in ('permanently_closed','temporarily_closed')
union all
select id,jsonb_build_object('id',id,'name',name,'list_name',lists,'google_maps_url',url,'note',note),
  case when names ~ '(^| )(da lat|dalat)( |$)' then 'da lat'
       when names ~ '(^| )(ha noi|hanoi)( |$)' then 'ha noi'
       when names ~ '(^| )(da nang|danang)( |$)' then 'da nang'
       when names ~ '(^| )(sai gon|ho chi minh|hcm)( |$)' then 'ho chi minh'
       else names end, '', '', names,
  places_private.fold(concat_ws(' ', name, lists, regexp_replace(note,'https?://[^[:space:]]+', '', 'gi')))
from (
  select encode(sha256(convert_to(google_maps_url,'UTF8')),'hex') id,google_maps_url url,min(name) name,
    string_agg(distinct coalesce(list_name,'Saved'),' · ') lists,
    places_private.fold(string_agg(distinct list_name,' ')) names,
    string_agg(distinct coalesce(note,''),E'\n') note
  from public.places
  where not exists(select 1 from places_private.import_runs) and google_maps_url like 'https://www.google.com/maps/%'
  group by google_maps_url
  having not bool_or(places_private.fold(coalesce(list_name,''))='not suggest')
) legacy;
revoke all on places_private.planner_places from public, anon, authenticated, service_role;

create function public.places_search(p_token text, filters jsonb)
returns setof jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if p_token is null or p_token !~ '^[a-f0-9]{64}$' or not exists (
    select 1 from places_private.runtime_keys where key_hash=sha256(convert_to(p_token,'UTF8'))
  ) then raise insufficient_privilege using message='Runtime access denied'; end if;
  return query
    select p.doc from places_private.planner_places p
    cross join lateral (
      select count(*) hits from jsonb_array_elements_text(filters->'keywords') word
      where strpos(p.search,word)>0
    ) score
    where (coalesce(filters->>'city','')='' or p.city=filters->>'city')
      and (coalesce(filters->>'district','')='' or p.district=filters->>'district')
      and (coalesce(filters->>'category','')='' or p.category=filters->>'category')
      and (coalesce(filters->>'list','')='' or strpos(p.lists,filters->>'list')>0)
      and (coalesce(filters->>'price_unit','')='' or p.doc->>'price_unit'=filters->>'price_unit')
      and (filters->>'max_price_vnd' is null or (p.doc->>'price_unit' <> 'unknown'
        and (p.doc->>'price_max_vnd')::numeric <= (filters->>'max_price_vnd')::numeric))
      and (filters->>'min_rating' is null or (p.doc->>'rating')::numeric * 5 /
        nullif((p.doc->>'rating_scale')::numeric,0) >= (filters->>'min_rating')::numeric)
      and (coalesce(filters->>'open_at','')='' or exists (
        select 1 from jsonb_array_elements_text(p.doc->'opening_hours_json'->left(filters->>'open_at',1)) period
        where left(period,5) <= right(filters->>'open_at',5) and right(period,5) > right(filters->>'open_at',5)))
      and (hits>0 or coalesce(jsonb_array_length(filters->'keywords'),0)=0)
    order by hits desc, p.id limit 12;
end $$;
revoke all on function public.places_search(text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.places_search(text,jsonb) to anon;
