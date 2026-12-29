"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Coffee, Ellipsis, Leaf,
  MapPin, MessagesSquare, Minus, Plus, Route, Sparkles, Undo2, Utensils, Waves,
} from "lucide-react";
import { PromptBox } from "@/shared/ui/chatgpt-prompt-input";
import type { PlaceSuggestion } from "../types";
import { Peaks, Streets } from "./TripArtwork";
import s from "./trip.module.css";

type Stop = PlaceSuggestion & { id: string; price?: number; time?: string };
const destinations = ["Đà Lạt", "Hà Nội", "Đà Nẵng", "Hội An", "Sài Gòn", "Hồ Chí Minh", "Hải Phòng", "Huế", "Ninh Bình", "Sa Pa", "Quảng Bình"];
const columns = ["Ngày 1", "Ngày 2", "Dự trữ"];
const money = (n?: number) => n == null ? "Chưa có giá" : n.toLocaleString("vi-VN") + " ₫";
const urlPattern = /https?:\/\/[^\s]+/gi;

function description(stop: Stop) {
  return stop.note.replace(urlPattern, "").trim() || stop.summary || stop.address || (stop.note ? "Xem liên kết trong chi tiết" : "Chưa có ghi chú");
}

function PlaceIcon({ stop }: { stop: Stop }) {
  const title = [stop.name, stop.list_name, stop.category].join(" ");
  const Icon = /cà phê|cafe|coffee/i.test(title) ? Coffee : /vườn|rừng|thiên nhiên/i.test(title) ? Leaf
    : /ẩm thực|nhà hàng|quán ăn|ăn gì/i.test(title) ? Utensils : /hồ |biển/i.test(title) ? Waves : MapPin;
  return <span className={s.icon}><Icon size={15} /></span>;
}

function priceLabel(stop: Stop) {
  if (stop.price != null) return <>{money(stop.price)}<small> / người</small></>;
  const { price_min_vnd: min, price_max_vnd: max, price_unit: unit } = stop;
  if (min == null && max == null) return "Chưa có giá";
  const range = min == null ? "Đến " + money(max) : max == null ? "Từ " + money(min)
    : min === max ? money(min) : money(min) + " – " + money(max);
  return <>{range}<small>{unit === "per_group" ? " / nhóm" : unit === "per_person" ? " / người"
    : unit === "per_item" ? " / món" : " · chưa rõ đơn vị"}</small></>;
}

function Links({ stop }: { stop: Stop }) {
  return <div className={s.links}>
    {stop.address && <span>{stop.address}</span>}
    {stop.rating != null && stop.rating_source && <span>★ {stop.rating}/{stop.rating_scale} · {stop.rating_source}</span>}
    {stop.hours_text && <span>{stop.hours_text}</span>}
    {stop.business_status?.endsWith("_closed") && <strong>Đã đóng cửa</strong>}
    {stop.id && stop.city && !stop.hours_text && <span>Chưa rõ giờ mở cửa</span>}
    {stop.sources?.map((url, i) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">Tham khảo {i+1} ↗</a>)}
    {/^https?:\/\//i.test(stop.google_maps_url) &&
      <a href={stop.google_maps_url} target="_blank" rel="noopener noreferrer">Google Maps ↗</a>}
    {stop.note.match(urlPattern)?.map((url, i) =>
      <a key={i} href={url} target="_blank" rel="noopener noreferrer">Nguồn {i + 1} ↗</a>)}
  </div>;
}
function unique(results: PlaceSuggestion[], existing: Stop[] = []) {
  const seen = new Set(existing.map(stop => stop.id));
  return results.flatMap(place => {
    const id = place.id || place.google_maps_url || JSON.stringify([place.name, place.list_name]);
    if (seen.has(id)) return [];
    seen.add(id);
    return [{ ...place, id }];
  });
}

function cost(stops: Stop[], people: number) {
  const known = stops.flatMap(stop => {
    if (stop.price != null) return [stop.price * people];
    // Budget at the upper bound. A dish price needs a quantity before it can be summed.
    if (stop.price_max_vnd == null) return [];
    if (stop.price_unit === "per_person") return [stop.price_max_vnd * people];
    return stop.price_unit === "per_group" ? [stop.price_max_vnd] : [];
  });
  const value = known.reduce((sum, amount) => sum + amount, 0);
  const missing = stops.length - known.length;
  const label = !stops.length ? "—" : !known.length ? "Chưa có giá"
    : money(value) + (missing ? " + " + missing + " chưa rõ" : "");
  return { label, value, complete: stops.length > 0 && !missing };
}

// Use the search ranking as an editable draft, never infer time or price from notes.
function draft(results: PlaceSuggestion[]) {
  const places = unique(results);
  const split = Math.min(2, Math.ceil(places.length / 2));
  return [places.slice(0, split), places.slice(split, 4), places.slice(4)];
}

function DailyRoute({ stops, people, day, city }: { stops: Stop[]; people: number; day: number; city?: string }) {
  const [selected, select] = useState(0);
  const current = stops[selected];
  const height = Math.max(380, stops.length * 87);
  const points = stops.length === 2
    ? (day === 0 ? [[82, 84], [314, 68]] : [[159, 246], [375, 283]])
    : stops.map((_, i) => [i % 2 ? 335 : 106, 74 + i * (height - 175) / Math.max(1, stops.length - 1)]);
  return <div className={s.route}>
    <section className={s.panel}>
      <div className={s.row}><h3>Sơ đồ hành trình</h3><small>Minh họa · Không dùng dẫn đường</small></div>
      <div className={s.map} style={{ aspectRatio: "480 / " + height }}>
        <svg aria-hidden viewBox={"0 0 480 " + height} preserveAspectRatio="none">
          <Streets />
          <polyline points={points.join(" ")} fill="none" stroke="var(--accent-blue-soft)" strokeDasharray="9 4" strokeWidth="4" />
        </svg>
        {stops.map((stop, i) => (
          <button key={stop.id} style={{ left: points[i][0] / 4.8 + "%", top: points[i][1] / height * 100 + "%" }}
            aria-label={"Điểm " + (i + 1) + ": " + stop.name}
            aria-pressed={selected === i} onClick={e => {
              select(i);
              e.currentTarget.closest("section")?.nextElementSibling?.querySelectorAll("button")[i]?.scrollIntoView({ block: "nearest" });
            }}>
            <b>{i + 1}</b><span>{stop.name}</span>
          </button>
        ))}
      </div>
      <div className={s.row}><strong>{stops.length} điểm</strong><small>Theo thứ tự trong lịch</small></div>
      {current && <>
        <output>{current.time || "Chưa đặt giờ"} · {current.name} · {cost([current], people).label} / nhóm</output>
        <Links stop={current} />
      </>}
    </section>
    <section>
      <div className={s.row}><h3>{columns[day]}{city && " · " + city}</h3><small>Chi phí nhóm</small></div>
      {!current && <p>Chưa có điểm dừng</p>}
      <div className={s.timeline}>
        {stops.map((stop, i) => (
          <button key={stop.id} aria-pressed={selected === i} onClick={() => select(i)}>
            <b>{String(i+1).padStart(2, "0")}</b>
            <PlaceIcon stop={stop} />
            <strong><time>{stop.time || "Chưa đặt giờ"}</time>{stop.name}</strong>
            <strong>{cost([stop], people).label}</strong>
            <small>{description(stop)}</small>
            <small>{i ? "Từ điểm " + i : "Điểm xuất phát"} · {stop.list_name}</small>
          </button>
        ))}
      </div>
    </section>
  </div>;
}

function Chat({ visible, loading, submit, messages }: {
  visible: boolean; loading: boolean; submit: (query: string) => void; messages: string[];
}) {
  const [panel, setPanel] = useState("");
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
      {panel === "history" && <div className={s.messages}>
        {messages.map((message, i) => <p key={i}>{message}</p>)}
      </div>}
      {panel === "ideas" && <div className={s.ideas}>
        {["Cà phê", "Ăn tối", "Đi dạo"].map(q =>
          <button key={q} disabled={loading} onClick={() => { setPanel(""); submit(q); }}>{q}</button>)}
      </div>}
      <PromptBox onSubmit={q => { setPanel(""); submit(q); }} loading={loading}
        placeholder="Bạn muốn thay đổi gì trong lịch trình?" />
      <div className={s.tools}>
        <button aria-expanded={panel === "ideas"} onClick={() => { setPanel(panel === "ideas" ? "" : "ideas"); }}><Sparkles />Gợi ý</button>
        <button aria-expanded={panel === "history"} onClick={() => { setPanel(panel === "history" ? "" : "history"); }}><MessagesSquare />Hội thoại</button>
      </div>
    </div>, document.body
  );
}

function Summary({ board, people, budget, featured, select, move }: {
  board: Stop[][]; people: number; budget: string; featured: Stop;
  select: (id: string) => void; move?: (stop: Stop, col: number, position: number) => void;
}) {
  const front = useRef<HTMLDivElement>(null);
  const direction = useRef(1);
  useLayoutEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const dir = direction.current;
      front.current?.animate([
        { opacity: .65, transform: `translateX(${dir*28}px) rotate(${dir*5}deg) scale(.95)` },
        { opacity: 1, transform: "none" },
      ], { duration: 280, easing: "ease-out" });
    }
  }, [featured.id]);
  const places = board.flat();
  const index = places.indexOf(featured);
  const neighbor = (step: number) => places[(index + step + places.length) % places.length];
  const col = board.findIndex(items => items.includes(featured));
  const total = cost(board[0].concat(board[1]), people);
  const left = Number(budget) - total.value;
  return <aside className={s.summary}>
    <section className={s.panel}>
      <div className={s.row}><h3>Địa điểm đã lưu</h3><small>{index + 1} / {places.length}</small></div>
      <div className={s.stage}>
        {places.length > 1 && [-1, 1].map(step =>
          <div key={step} className={s.layer} aria-hidden><PlaceIcon stop={neighbor(step)} /></div>)}
        <div ref={front} className={s.featured}>
          <div className={s.row}>
            <div className={s.name}><PlaceIcon stop={featured} /><strong>{featured.name}<small>{featured.list_name}</small></strong></div>
            <span>{columns[col]}</span>
          </div>
          <p>{description(featured)}</p>
          <strong>{priceLabel(featured)}</strong>
        </div>
        <button disabled={places.length < 2} aria-label="Điểm trước" onClick={() => { direction.current = -1; select(neighbor(-1).id); }}><ChevronLeft /></button>
        <button disabled={places.length < 2} aria-label="Điểm tiếp theo" onClick={() => { direction.current = 1; select(neighbor(1).id); }}><ChevronRight /></button>
      </div>
      {move ? <div className={s.actions}>{[0,1].map(i =>
        <button key={i} disabled={col === i} onClick={() => move(featured, i, board[i].length)}>
          {col === i ? "Đang ở " : "Chuyển vào "}{columns[i]}
        </button>)}</div> : <Links stop={featured} />}
    </section>
    <section className={s.panel}>
      <div className={s.row}><h3>Chi phí theo ngày</h3><span className={s.badge}>{people} người</span></div>
      {board.slice(0,2).map((items,i) => {
        const subtotal = cost(items,people);
        return <div key={i}>
          <div className={s.row}>{columns[i]}<strong>{subtotal.label}</strong></div>
          <div className={s.bar}><div style={{width: 100 * subtotal.value / Math.max(1, +budget, total.value) + "%"}} /></div>
        </div>;
      })}
      <div className={s.totals}>
        <div className={s.row}><small>{board.slice(0,2).flat().some(stop => stop.price == null && stop.price_max_vnd != null && stop.price_min_vnd !== stop.price_max_vnd) ? "Ước tính theo giá cao" : "Tổng dự kiến"}</small><strong>{total.label}</strong></div>
        <div className={s.row}><small>Ngân sách nhóm</small>{budget ? money(+budget) : "Chưa đặt"}</div>
        <div className={s.balance}>
          {!total.complete ? "Nhập giá trong menu từng thẻ" : !budget ? "Chưa đặt ngân sách" :
            <>{left < 0 ? "Vượt ngân sách" : "Còn dư"}<strong>{money(Math.abs(left))}</strong></>}
        </div>
      </div>
    </section>
  </aside>;
}

interface Props {
  initial: PlaceSuggestion[];
  query: string;
  active: boolean;
  results: PlaceSuggestion[];
  loading: boolean;
  error: string | null;
  searchCount: number;
  submit: (query: string) => void;
  exit: () => void;
}

export function TripPlanner({ initial, query, active, results, loading, error, searchCount, submit, exit }: Props) {
  const city = destinations.find(name => query.normalize("NFC").toLowerCase().includes(name.toLowerCase())) ?? (initial.every(p => p.city === initial[0].city) ? initial[0]?.city : undefined);
  const [board, setBoard] = useState<Stop[][]>(() => draft(initial));
  const [previous, setPrevious] = useState<Stop[][]>();
  const [people, setPeople] = useState(1);
  const [budget, setBudget] = useState("");
  const [day, setDay] = useState<number | null>(null);
  const [reviewed, setReviewed] = useState(searchCount);
  const [selection, select] = useState("");
  const [editing, setEditing] = useState<Stop>();
  const [target, setTarget] = useState<{ col: number; slot: number }>();
  const positions = useRef(new Map<string, DOMRect>());
  const grid = useRef<HTMLDivElement>(null);
  function rememberPositions() {
    positions.current.clear();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    grid.current?.querySelectorAll<HTMLElement>("[data-stop]").forEach(el => {
      positions.current.set(el.dataset.stop!, el.getBoundingClientRect());
    });
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const origin = useRef<{ button: HTMLButtonElement; y: number } | null>(null);
  const moved = useRef<string | null>(null);
  const dragged = useRef<Stop | null>(null);
  const stops = board.flat();
  const scheduled = board[0].concat(board[1]);
  const [listView, setListView] = useState(false);
  const [compare, setCompare] = useState(false);
  const [variant, setVariant] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [queries, setQueries] = useState<string[]>([]);
  const total = cost(scheduled, people);
  const costs = board.map(list => cost(list, people));
  const featured = stops.find(stop => stop.id === selection) ?? stops[0];
  const additions = unique(results, stops);
  const incoming = reviewed !== searchCount;
  const outgoing = scheduled[scheduled.length - 1 - variant % Math.max(1,scheduled.length)];
  const replacement = board[2][Math.floor(variant / Math.max(1, scheduled.length)) % Math.max(1,board[2].length)];
  const canSwap = !!outgoing && !!replacement;
  const proposed = incoming ? [board[0], board[1], board[2].concat(additions)] :
    !canSwap ? board : board.map(list => list.map(stop => {
      if (stop === outgoing) return { ...replacement, time: outgoing.time };
      if (stop === replacement) return { ...outgoing, time: undefined };
      return stop;
    }));
  const pending = incoming ? additions.length > 0 : canSwap && !dismissed;
  const nextCost = pending ? cost(proposed[0].concat(proposed[1]), people) : total;
  const delta = nextCost.value - total.value;
  const messages = [query, "Lịch nháp theo thứ tự tìm kiếm. Chỉ lưu đến khi tải lại hoặc rời trang.", ...queries];
  if (queries.length) messages.push(error || (loading ? "Đang tìm…" : "Tìm thấy " + results.length + " địa điểm."));
  useLayoutEffect(() => {
    if (editing) dialog.current?.showModal();
  }, [editing]);

  useLayoutEffect(() => {
    if (day !== null) {
      back.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (origin.current) {
      const { button, y } = origin.current;
      origin.current = null;
      button.focus({ preventScroll: true });
      window.scrollTo({ top: y, behavior: "instant" });
      // The dock's ResizeObserver updates the bottom inset as the board remounts.
      const frame = requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
      return () => cancelAnimationFrame(frame);
    }
  }, [day]);

  function search(query: string) {
    setQueries(prev => [...prev.slice(-6), query]); setCompare(false);
    submit(city ? city + " · " + query : query);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function commit(next: Stop[][]) {
    setCompare(false);
    setDismissed(true);
    rememberPositions();
    setPrevious(board);
    setBoard(next);
  }

  useLayoutEffect(() => {
    grid.current?.querySelectorAll<HTMLElement>("[data-stop]").forEach(el => {
      const from = positions.current.get(el.dataset.stop!);
      const to = el.getBoundingClientRect();
      if (from && (from.x !== to.x || from.y !== to.y) && Math.abs(from.y - to.y) < 440) {
        el.animate([{ transform: `translate(${from.x-to.x}px,${from.y-to.y}px)` }, { transform: "none" }],
          { duration: 220, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    });
    positions.current.clear();
    if (!moved.current) return;
    const card = Array.from(document.querySelectorAll<HTMLElement>("[data-stop]"))
      .find(el => el.dataset.stop === moved.current);
    moved.current = null;
    card?.querySelector<HTMLButtonElement>("button[aria-label]")?.focus({ preventScroll: true });
  }, [board]);

  function move(stop: Stop, col: number, position: number) {
    const next = board.map(list => list.filter(item => item.id !== stop.id));
    next[col].splice(position, 0, stop);
    moved.current = stop.id;
    select(stop.id);
    commit(next);
  }

  const summary = <Summary board={board} people={people} budget={budget}
    featured={featured} select={select} move={day === null ? move : undefined} />;

  const offer = <section className={s.offer} aria-live="polite">
    <div className={s.row}>
      <div className={s.tags}>
        <b>{incoming ? "Đề xuất" : "Gợi ý lịch"}</b>
        <span className={s.badge}>{incoming ? "Kết quả tìm kiếm" : pending ?
          columns[board.findIndex(list => list.includes(outgoing))] : "Lịch nháp"}</span>
      </div>
      <div className={s.actions}>
        {pending && !loading && !error && <>
          <button aria-expanded={compare} onClick={() => setCompare(!compare)}>{compare ? "Thu gọn" : "So sánh"}</button>
          <button className={s.primary} onClick={() => {
            commit(proposed);
            if (incoming) setReviewed(searchCount);
          }}>Chấp nhận</button>
          <button onClick={() => { setReviewed(searchCount); setDismissed(true); setCompare(false); }}>Hủy</button>
        </>}
        {!loading && (incoming || error ? <button onClick={() => {
          if (queries.length) search(queries[queries.length - 1]);
          else exit();
        }}>{error ? "Thử lại" : "Tìm lại"}</button> : canSwap &&
          <button onClick={() => { setVariant(variant + 1); setDismissed(false); }}>Gợi ý lại</button>)}
      </div>
    </div>
    <div className={s.diff}>
      {loading ? "Đang tìm địa điểm…" : error ? <span role="alert">{error}</span> :
        incoming ? (additions.length ? "Thêm vào dự trữ · " + additions.map(place => place.name).join(", ")
          : results.length ? "Các điểm này đã có trong lịch." : "Không tìm thấy địa điểm phù hợp.") :
        pending ? <>
          <del>− {outgoing.name}{outgoing.price != null && " (" + money(outgoing.price) + "/người)"}</del>
          <ArrowRight size={16} />
          <ins>+ {replacement.name}{replacement.price != null && " (" + money(replacement.price) + "/người)"}</ins>
          <span>· Giữ nguyên các điểm còn lại</span>
          <strong>{total.complete && nextCost.complete ? <>
            {delta > 0 ? "+" : ""}{money(delta)}
            {budget && (nextCost.value > +budget ? " · Vượt " : " · Còn ") + money(Math.abs(+budget-nextCost.value))}
          </> : "Chưa đủ giá để so sánh"}</strong>
        </> : "Thêm điểm từ ô chat hoặc kéo thẻ để điều chỉnh lịch."}
    </div>
  </section>;

  const comparison = compare && pending && !loading && !error && <div className={s.compare}>
    {[board, proposed].map((plan, i) => <section className={s.panel} key={i}>
      <h3>{i ? "Đề xuất" : "Lịch hiện tại"} · {i ? nextCost.label : total.label}</h3>
      {plan.slice(0, incoming ? 3 : 2).map((list, col) =>
        <p key={col}>{columns[col]} · {list.map(stop => stop.name).join(" → ") || "—"}</p>)}
    </section>)}
  </div>;

  return (
    <div hidden={!active} className={s.trip} lang="vi">
      <Chat visible={active && day === null} loading={loading} submit={search} messages={messages} />
      {day !== null && (
        <div className={s.page} onKeyDown={e => { if (e.key === "Escape") setDay(null); }}>
          <div className={s.row}>
            <button ref={back} onClick={() => setDay(null)}><ArrowLeft size={16} /> Bảng lịch trình</button>
            <small>{people} người · {total.label} / chuyến</small>
          </div>
          <div><h2>Tuyến đi {city || "từng ngày"}</h2><p>Chọn một điểm trên sơ đồ hoặc lịch trình để xem chặng tương ứng.</p></div>
          {offer}{comparison}
          <div className={s.toolbar}>
            <div className={s.switcher}>
              {[0, 1].map(i => <button key={i} aria-pressed={day === i} onClick={() => setDay(i)}>{columns[i]}</button>)}
            </div>
            <strong>{costs[day].label}</strong>
          </div>
          <DailyRoute key={day + ":" + board[day].map(stop => stop.id).join("|")} stops={board[day]} people={people} day={day} city={city} />
          {summary}
        </div>
      )}
      <div hidden={day !== null} className={s.page}>
        <header className={s.hero}>
          <Peaks />
          <div>
            <button className={s.return} onClick={exit}><ArrowLeft size={13} /> Kết quả tìm kiếm</button>
            <h2>{city ? city + " trong" : "Lịch trình"} 2 ngày</h2>
            <p>Kéo thẻ để đổi lịch. Chọn một ngày để xem tuyến đi.</p>
          </div>
          <div className={s.params}>
            <div className={s.row}>Số người
              <div className={s.step}>
                <button aria-label="Giảm số người" disabled={people <= 1} onClick={() => setPeople(people-1)}><Minus size={16} /></button>
                <input type="number" aria-label="Số người" min="1" max="99" value={people}
                  onChange={e => setPeople(Math.min(99, Math.max(1, Math.trunc(+e.target.value))))} />
                <button aria-label="Tăng số người" disabled={people >= 99} onClick={() => setPeople(people+1)}><Plus size={16} /></button>
              </div>
            </div>
            <label>Ngân sách nhóm
              <input inputMode="numeric" placeholder="Chưa đặt" value={budget ? Number(budget).toLocaleString("vi-VN") : ""}
                onChange={e => setBudget(e.target.value.replace(/\D/g, "").slice(0,12))} /> ₫
            </label>
          </div>
        </header>
        {offer}{comparison}
        <div className={s.toolbar}>
          <div className={s.switcher}>
            <button aria-pressed={listView} onClick={() => setListView(true)}>Danh sách</button>
            <button aria-pressed={!listView} onClick={() => setListView(false)}>Tổng quan</button>
          </div>
          <span>{scheduled.length} điểm · {total.label}</span>
          <button disabled={!previous} onClick={() => {
            if (previous) { rememberPositions(); setBoard(previous); }
            setPrevious(undefined); setCompare(false); setDismissed(false);
          }}><Undo2 size={16} /> Hoàn tác</button>
        </div>
        <div className={s.workspace} onFocus={event => {
          if (!event.target.matches(":focus-visible") || event.target.closest("dialog")) return;
          const rect = event.target.getBoundingClientRect();
          const tail = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--trip-tail"));
          if (rect.bottom > innerHeight - tail || rect.top < 80) {
            event.target.scrollIntoView({ block: "center", behavior: "instant" });
          }
        }}>
          <div ref={grid} className={listView ? s.list : s.board}>
          {board.map((list, col) => (
            <section key={col} aria-label={columns[col]} className={s.column} data-receiving={target?.col === col || undefined}
              onDragOver={e => {
                if (!dragged.current) return;
                e.preventDefault();
                const card = (e.target as Element).closest("article");
                const before = list.findIndex(item => item.id === card?.dataset.stop);
                const after = card && e.clientY > card.getBoundingClientRect().top + card.offsetHeight / 2;
                setTarget({ col, slot: before < 0 ? list.length : before + Number(after) });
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
                setTarget(undefined);
                dragged.current = null;
              }}>
              <div className={s.row}><h3>{columns[col]} <span className={s.badge}>{list.length}</span></h3><small>{col < 2 ? costs[col].label : "Ngoài lịch"}</small></div>
              {col < 2 && <button className={s.view} onClick={e => {
                origin.current = { button: e.currentTarget, y: scrollY };
                setDay(col);
              }}><Route size={16} /> Xem tuyến &amp; giờ <ChevronRight size={16} /></button>}
              {col === 2 && <small>Chưa tính vào chi phí</small>}
              {!list.length && <p>Chưa có điểm dừng</p>}
              {list.map((stop, i) => (
                <article key={stop.id} data-stop={stop.id} draggable
                  data-insert={target?.col !== col ? undefined : target.slot === i ? "before" :
                    i === list.length - 1 && target.slot === list.length ? "after" : undefined}
                  onDragStart={e => {
                    dragged.current = stop;
                    e.currentTarget.dataset.dragging = "true";
                    e.dataTransfer.setData("text/plain", String(i));
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragEnd={e => { delete e.currentTarget.dataset.dragging; dragged.current = null; setTarget(undefined); }}>
                  <button className={s.name} aria-pressed={featured.id === stop.id} onClick={() => select(stop.id)}>
                    <PlaceIcon stop={stop} />
                    <strong>{stop.name}<small>{stop.list_name}{stop.time && " · " + stop.time}</small></strong>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                  </button>
                  <p>{description(stop)}</p>
                  <div className={s.row}>
                    <strong>{priceLabel(stop)}</strong>
                    <button aria-label={"Sửa " + stop.name} onClick={() => setEditing(stop)}><Ellipsis size={17} /></button>
                  </div>
                </article>
              ))}
            </section>
          ))}
          </div>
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
            <p>{description(editing)}</p>
            <p>{priceLabel(editing)}</p>
            <Links stop={editing} />
            <label>Cột<select name="column" defaultValue={board.findIndex(list => list.includes(editing))}>
              {columns.map((name, i) => <option key={name} value={i}>{name}</option>)}
            </select></label>
            <label>Vị trí<input name="position" type="number" min="1" placeholder="Tự động" /></label>
            <label>Giờ<input name="time" type="time" defaultValue={editing.time} /></label>
            <label>Giá mỗi người (₫)<input name="price" type="number" min="0" max="99999999999" placeholder="Chưa có giá" defaultValue={editing.price} /></label>
            <div className={s.row}>
              <button type="button" onClick={() => dialog.current?.close()}>Hủy</button>
              <button className={s.view}>Lưu</button>
            </div>
          </form>
        </dialog>
      )}
    </div>
  );
}
