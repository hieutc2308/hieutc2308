"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Ellipsis, MapPin, Route, Undo2 } from "lucide-react";
import { PromptBox } from "@/shared/ui/chatgpt-prompt-input";
import type { PlaceSuggestion } from "../types";
import s from "./trip.module.css";

type Stop = PlaceSuggestion & { id: string; price?: number; time?: string };
const columns = ["Day 1", "Day 2", "Reserve"];
const money = (n?: number) => n == null ? "Price unknown" : n.toLocaleString("en-US") + " ₫";

function unique(results: PlaceSuggestion[], existing: Stop[] = []) {
  const seen = new Set(existing.map(stop => stop.id));
  return results.flatMap(place => {
    const id = place.google_maps_url || JSON.stringify([place.name, place.list_name]);
    if (seen.has(id)) return [];
    seen.add(id);
    return [{ ...place, id }];
  });
}

function cost(stops: Stop[], people: number) {
  const known = stops.filter(stop => stop.price != null);
  const value = known.reduce((sum, stop) => sum + stop.price! * people, 0);
  const missing = stops.length - known.length;
  const label = !stops.length ? "—" : !known.length ? "Price unknown"
    : money(value) + (missing ? " + " + missing + " unpriced" : "");
  return { label, value, complete: stops.length > 0 && !missing };
}

function MapsLink({ stop }: { stop: Stop }) {
  return /^https?:\/\//i.test(stop.google_maps_url) ? (
    <a href={stop.google_maps_url} target="_blank" rel="noopener noreferrer">Open in Maps ↗</a>
  ) : null;
}

function DailyRoute({ stops, people }: { stops: Stop[]; people: number }) {
  const [selected, select] = useState(0);
  if (!stops.length) return <p>No stops yet</p>;
  const current = stops[selected];
  const points = stops.map((_, i) => [i % 2 ? 71 : 29, 48 + i * 88]);
  const height = stops.length * 88;
  return (
    <div className={s.route}>
      <section className={s.panel}>
        <h3>Route overview</h3>
        <p>Sequence only · not for navigation</p>
        <div className={s.map} style={{ height }}>
          <svg aria-hidden viewBox={"0 0 100 " + height} preserveAspectRatio="none">
            <polyline points={points.join(" ")} fill="none" stroke="var(--primary)" strokeDasharray="6 4" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          </svg>
          {stops.map((stop, i) => (
            <button key={stop.id} style={{ left: points[i][0] + "%", top: points[i][1] }}
              aria-label={"Route stop " + (i + 1) + ": " + stop.name}
              aria-pressed={selected === i} onClick={() => select(i)}>
              <b>{i + 1}</b><span>{stop.name}</span>
            </button>
          ))}
        </div>
        <output>{current.time || "Time unset"} · {current.name} · {cost([current], people).label}</output>
        <MapsLink stop={current} />
      </section>
      <div className={s.timeline}>
        {stops.map((stop, i) => (
          <button key={stop.id} aria-pressed={selected === i} onClick={() => select(i)}>
            <b>{i + 1}</b>
            <span className={s.row}><strong>{stop.time || "Time unset"}</strong>{cost([stop], people).label}</span>
            <strong>{stop.name}</strong>
            <small>{stop.list_name}</small>
            <span>{stop.note}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Chat({ visible, loading, submit }: {
  visible: boolean; loading: boolean; submit: (query: string) => void;
}) {
  const dock = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!visible) return;
    const root = document.documentElement;
    const el = dock.current!;
    function measure() {
      const atEnd = scrollY > 0 && Math.abs(root.scrollHeight - innerHeight - scrollY) < 2;
      const gap = Math.ceil(el.offsetHeight + parseFloat(getComputedStyle(el).bottom) + 32) + "px";
      if (root.style.getPropertyValue("--trip-tail") === gap) return;
      root.style.setProperty("--trip-tail", gap);
      if (atEnd) window.scrollTo({ top: root.scrollHeight, behavior: "instant" });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--trip-tail");
    };
  }, [visible]);
  // The page transition uses a CSS filter, which would anchor fixed children to the page.
  return createPortal(
    <div hidden={!visible} role="region" aria-label="Trip chat" ref={dock} className={s.dock}>
      <PromptBox onSubmit={submit} loading={loading} placeholder="Find more places for this trip…" />
    </div>, document.body
  );
}

interface Props {
  initial: PlaceSuggestion[];
  active: boolean;
  results: PlaceSuggestion[];
  loading: boolean;
  error: string | null;
  searchCount: number;
  submit: (query: string) => void;
  exit: () => void;
}

export function TripPlanner({ initial, active, results, loading, error, searchCount, submit, exit }: Props) {
  const [board, setBoard] = useState<Stop[][]>(() => [[], [], unique(initial)]);
  const [previous, setPrevious] = useState<Stop[][]>();
  const [people, setPeople] = useState(1);
  const [budget, setBudget] = useState("");
  const [day, setDay] = useState<number | null>(null);
  const [reviewed, setReviewed] = useState(searchCount);
  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState<Stop>();
  const [target, setTarget] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const origin = useRef<{ button: HTMLButtonElement; y: number } | null>(null);
  const moved = useRef<string | null>(null);
  const dragged = useRef<Stop | null>(null);
  const stops = board.flat();
  const scheduled = board[0].concat(board[1]);
  const total = cost(scheduled, people);
  const costs = board.map(list => cost(list, people));
  const additions = unique(results, stops);
  const library = [...stops].sort((a, b) => a.name.localeCompare(b.name));
  const featured = library[index % library.length];

  useLayoutEffect(() => {
    if (editing) dialog.current?.showModal();
  }, [editing]);

  useLayoutEffect(() => {
    if (day !== null) {
      back.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (origin.current) {
      origin.current.button.focus({ preventScroll: true });
      window.scrollTo({ top: origin.current.y, behavior: "instant" });
      origin.current = null;
    }
  }, [day]);

  function search(query: string) {
    submit(query);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function commit(next: Stop[][]) {
    setPrevious(board);
    setBoard(next);
  }

  useLayoutEffect(() => {
    if (!moved.current) return;
    const card = Array.from(document.querySelectorAll<HTMLElement>("[data-stop]"))
      .find(el => el.dataset.stop === moved.current);
    moved.current = null;
    card?.querySelector("button")?.focus({ preventScroll: true });
  }, [board]);

  function move(stop: Stop, col: number, position: number) {
    const next = board.map(list => list.filter(item => item.id !== stop.id));
    next[col].splice(position, 0, stop);
    moved.current = stop.id;
    commit(next);
  }

  const summary = (
    <aside className={s.summary}>
      <div className={s.panel}>
        <div className={s.row}><h3>Trip places</h3><small>{index % library.length + 1} / {library.length}</small></div>
        <div className={s.featured}>
          <MapPin size={20} /><strong>{featured.name}</strong>
          <span>{featured.list_name}</span><p>{featured.note}</p>
          <MapsLink stop={featured} />
        </div>
        <div className={s.row}>
          <button aria-label="Previous place" onClick={() => setIndex((index + library.length - 1) % library.length)}><ChevronLeft /></button>
          <small>{columns[board.findIndex(list => list.includes(featured))]}</small>
          <button aria-label="Next place" onClick={() => setIndex((index + 1) % library.length)}><ChevronRight /></button>
        </div>
      </div>
      <div className={s.panel}>
        <div className={s.row}><h3>Group costs</h3><small>{people} ×</small></div>
        {costs.slice(0, 2).map((item, i) => (
          <div key={i}>
            <div className={s.row}><small>{columns[i]}</small>{item.label}</div>
            {board[i].some(stop => stop.price != null) &&
              <progress max={Math.max(total.value, Number(budget), 1)} value={item.value} aria-label={columns[i]} />}
          </div>
        ))}
        <div className={s.row}><strong>Total</strong><strong>{total.label}</strong></div>
        {budget && total.complete && <p>{total.value > +budget ? "Over by " : "Remaining "}{money(Math.abs(+budget - total.value))}</p>}
      </div>
    </aside>
  );

  return (
    <div hidden={!active} className={s.trip}>
      <Chat visible={active && day === null} loading={loading} submit={search} />
      {day !== null && (
        <div onKeyDown={e => { if (e.key === "Escape") setDay(null); }}>
          <div className={s.row}>
            <button ref={back} onClick={() => setDay(null)}><ArrowLeft size={16} /> Back to board</button>
            <small>{people} × · Trip {total.label}</small>
          </div>
          <h2>{columns[day]}</h2>
          <div className={s.row}>
            <div className="flex gap-1">
              {[0, 1].map(i => <button key={i} aria-pressed={day === i} onClick={() => setDay(i)}>{columns[i]}</button>)}
            </div>
            <strong>{costs[day].label}</strong>
          </div>
          <DailyRoute key={day} stops={board[day]} people={people} />
          {summary}
        </div>
      )}
      <div hidden={day !== null}>
        <div className={s.row}>
          <button onClick={exit}><ArrowLeft size={16} /> Search results</button>
          <button disabled={!previous} onClick={() => { if (previous) setBoard(previous); setPrevious(undefined); }}><Undo2 size={16} /> Undo</button>
        </div>
        <div className={s.row}>
          <div><h2>Trip itinerary</h2><p>Drag to reorder or use the card menu. Changes last until you leave or reload.</p></div>
          <div className="grid gap-2">
            <label>Travelers <input type="number" min="1" max="99" value={people}
              onChange={e => setPeople(Math.min(99, Math.max(1, Math.trunc(+e.target.value))))} /></label>
            <label>Budget (₫) <input type="number" min="0" placeholder="Optional" value={budget}
              onChange={e => setBudget(+e.target.value >= 0 ? e.target.value : "")} /></label>
          </div>
        </div>
        {loading ? <p role="status">Looking for more places…</p> : error ? <p role="alert">{error}</p> :
          reviewed !== searchCount && <section className={s.offer} aria-live="polite">
            <div>{!results.length ? "No matching places" : !additions.length ? "All results are already on your board" :
              "Add to reserve · " + additions.map(place => place.name).join(", ")}</div>
            {!!additions.length && <button onClick={() => {
              commit([board[0], board[1], board[2].concat(additions)]);
              setReviewed(searchCount);
            }}>Accept</button>}
            <button onClick={() => setReviewed(searchCount)}>Dismiss</button>
          </section>}
        <div className={s.workspace} onFocus={event => {
          if (!event.target.matches(":focus-visible") || event.target.closest("dialog")) return;
          const rect = event.target.getBoundingClientRect();
          const tail = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--trip-tail"));
          if (rect.bottom > innerHeight - tail || rect.top < 80) {
            event.target.scrollIntoView({ block: "center", behavior: "instant" });
          }
        }}>
          {board.map((list, col) => (
            <section key={col} aria-label={columns[col]} className={s.panel}
              onDragOver={e => {
                if (!dragged.current) return;
                e.preventDefault();
                const card = (e.target as Element).closest("article");
                setTarget(card?.dataset.stop ?? "");
              }}
              onDrop={e => {
                e.preventDefault();
                const stop = dragged.current;
                if (!stop) return;
                const card = (e.target as Element).closest("article");
                const before = list.findIndex(item => item.id === card?.dataset.stop);
                const after = card && e.clientY > card.getBoundingClientRect().top + card.offsetHeight / 2;
                const slot = before < 0 ? list.length : before + Number(after);
                const from = list.indexOf(stop);
                move(stop, col, slot - Number(from >= 0 && from < slot));
                setTarget("");
                dragged.current = null;
              }}>
              <div className={s.row}><h3>{columns[col]}</h3><small>{col < 2 ? costs[col].label : "Not in total"}</small></div>
              {col < 2 && <button className={s.view} onClick={e => {
                origin.current = { button: e.currentTarget, y: scrollY };
                setDay(col);
              }}><Route size={16} /> View route &amp; times <ChevronRight size={16} /></button>}
              {!list.length && <p>No stops yet</p>}
              {list.map((stop, i) => (
                <article key={stop.id} data-stop={stop.id} draggable
                  className={target === stop.id ? s.target : undefined}
                  onDragStart={e => {
                    dragged.current = stop;
                    e.dataTransfer.setData("text/plain", String(i));
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragEnd={() => { dragged.current = null; setTarget(""); }}>
                  <div className={s.row}><strong>{stop.name}</strong><small>{String(i + 1).padStart(2, "0")}</small></div>
                  <small>{stop.list_name}{stop.time && " · " + stop.time}</small>
                  <p>{stop.note}</p>
                  <div className={s.row}>
                    <span>{money(stop.price)}{stop.price != null && " / person"}</span>
                    <button aria-label={"Edit " + stop.name} onClick={() => setEditing(stop)}><Ellipsis size={17} /></button>
                  </div>
                </article>
              ))}
            </section>
          ))}
          {summary}
        </div>
      </div>
      {editing && (
        <dialog className={s.dialog} ref={dialog} onClose={() => setEditing(undefined)} aria-label={editing.name}>
          <form onSubmit={e => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const price = form.get("price");
            const col = Number(form.get("column"));
            const position = form.get("position");
            const current = board[col].indexOf(editing);
            move({ ...editing, price: price ? Number(price) : undefined, time: String(form.get("time")) },
              col, position ? Number(position) - 1 : current < 0 ? board[col].length : current);
            dialog.current?.close();
          }}>
            <h3>{editing.name}</h3>
            <MapsLink stop={editing} />
            <label>Column<select name="column" defaultValue={board.findIndex(list => list.includes(editing))}>
              {columns.map((name, i) => <option key={name} value={i}>{name}</option>)}
            </select></label>
            <label>Position<input name="position" type="number" min="1" placeholder="Auto" /></label>
            <label>Time<input name="time" type="time" defaultValue={editing.time} /></label>
            <label>VND per person<input name="price" type="number" min="0" max="99999999999" placeholder="Unknown" defaultValue={editing.price} /></label>
            <div className={s.row}>
              <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
              <button className={s.view}>Save</button>
            </div>
          </form>
        </dialog>
      )}
    </div>
  );
}
