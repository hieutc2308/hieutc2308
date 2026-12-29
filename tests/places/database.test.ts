import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { normalize } from "../../scripts/places-contract";
import { fixture } from "./fixture";

test("publish, replay, strict filtering, failed deletion and cascading purge", { skip: !process.env.PLACES_TEST_SOCKET }, () => {
  const first = normalize(fixture());
  const next = fixture("fixture-v2", "2026-01-02T06:00:00+07:00");
  next.Saved = next.Saved.filter(row => row.place_key !== "fixture-0");
  next.metadata.entry_count -= 2;
  next.metadata.list_counts_json["Dalat bái tránh"]--;
  next.metadata.list_counts_json["Ăn vặt"]--;
  const second = normalize(next);
  const sql = `
    begin;
    set local places.test = 'on';
    insert into places_private.runtime_keys values (sha256(convert_to(repeat('a',64),'UTF8')));
    do $test$
    declare
      a jsonb := $a$${JSON.stringify(first)}$a$;
      b jsonb := $b$${JSON.stringify(second)}$b$;
      result jsonb;
    begin
      if exists(select from places_private.import_runs) then raise exception 'Disposable DB only'; end if;
      if public.places_publish(a) <> 120 then raise exception 'Wrong count'; end if;
      if public.places_publish(a) <> 0 then raise exception 'Replay'; end if;
      begin
        perform public.places_search('invalid','{}');
        raise exception 'Invalid token accepted';
      exception when insufficient_privilege then null; end;
      select jsonb_agg(x) into result from public.places_search(repeat('a',64),
       '{"city":"da lat","keywords":["banh"],"max_price_vnd":55000,"open_at":"1 10:00","min_rating":4}') x;
      if jsonb_array_length(result) is distinct from 1 or result->0->>'id' <> 'fixture-0' then raise exception 'Wrong search results'; end if;
      if (select count(*) from places_private.planner_places) <> 118 then raise exception 'Exclusions'; end if;
      begin
        perform public.places_publish(b);
        raise exception 'Deleted without permission';
      exception when others then if sqlerrm <> 'Unconfirmed removals' then raise; end if; end;
      if public.places_publish(b, array['fixture-0']) <> 119 then raise exception 'Wrong purge'; end if;
      if exists (select from places_private.source_entries where place_id='fixture-0')
         or exists (select from places_private.place_overrides where place_id='fixture-0')
         or exists (select from places_private.place_sources where place_id='fixture-0')
         or exists (select from places_private.place_enrichment where place_id='fixture-0')
         or public.places_publish(a) <> 0 then raise exception 'Residual data'; end if;
    end $test$;
    rollback;`;
  execFileSync("psql", ["-X","-h",process.env.PLACES_TEST_SOCKET!, "-p","55963","-d","postgres","-v","ON_ERROR_STOP=1"], { input: sql });
});
