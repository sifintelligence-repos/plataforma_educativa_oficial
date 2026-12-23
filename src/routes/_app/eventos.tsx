import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, ChevronDown, Menu, Plus, Search, Star, X } from "lucide-react";
import { useCampus } from "@/components/campus";
import { useIngress } from "@/components/ingress";
import { addAcademyEvent } from "@/lib/ingress.functions";

export const Route = createFileRoute("/_app/eventos")({ component: EventsPage });

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function EventsPage() {
  const { snapshot, loading, error, reload } = useCampus();
  const { snapshot: ingress, reload: reloadIngress } = useIngress();
  const canPost = ingress?.profile?.role === "profesor" || ingress?.profile?.role === "ceo";
  const [cursor, setCursor] = useState(() => new Date(2022, 1, 1));
  const [selected, setSelected] = useState(10);
  const [notes, setNotes] = useState<Record<string, string>>({ "2022-2-10": "February note" });
  const [lines, setLines] = useState<string[]>(["", "", "", "", "", "", "", ""]);
  const [paper, setPaper] = useState<"grid" | "line" | "dot" | "blank">("grid");
  const [section, setSection] = useState("Overview");
  const [menu, setMenu] = useState(false);
  const [composer, setComposer] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState("");
  const [detail, setDetail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const cells = useMemo(() => monthCells(year, month), [year, month]);
  const key = `${year}-${month}-${selected}`;
  const events = ingress?.events ?? [];

  if (loading || !snapshot) {
    return <main className="grid min-h-screen place-items-center bg-[#0c0c0e] text-sm text-[#9b9ca6]">{error ?? "Loading schedule…"} {error ? <button className="btn btn-ghost" type="button" onClick={reload}>Retry</button> : null}</main>;
  }

  async function publish(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    try {
      await addAcademyEvent({ data: { title, date, time, place, detail } });
      setTitle("");
      setDetail("");
      setComposer(false);
      reloadIngress();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not publish.");
    }
  }

  return (
    <main className="min-h-screen bg-[#0c0c0e] text-[#f3f3f4]">
      <header className="mx-auto flex max-w-[980px] items-center justify-between px-6 py-6">
        <p className="text-sm tracking-wide text-[#b9b9be]">Digital Planner</p>
        <button type="button" aria-label="Menu" onClick={() => setMenu(true)}>
          <Menu className="size-5 text-[#d5d5d8]" />
        </button>
      </header>

      <div className="mx-auto grid max-w-[980px] gap-8 px-4 pb-16">
        <Device>
          <div className="flex items-center justify-between px-4 py-3 text-xs text-[#9a9aa2]">
            <span className="flex gap-1.5"><i className="size-2 rounded-full bg-[#3a3a40]" /><i className="size-2 rounded-full bg-[#3a3a40]" /><i className="size-2 rounded-full bg-[#3a3a40]" /></span>
            <span className="text-sm font-semibold tracking-[0.2em] text-white">{year}</span>
            <span className="flex gap-3"><Search className="size-3.5" /><Star className="size-3.5" /></span>
          </div>
          <div className="grid md:grid-cols-[220px_minmax(0,1fr)]">
            <section className="border-t border-white/5 px-4 py-4 md:border-r">
              <h2 className="text-lg font-semibold">Today Plan</h2>
              <button type="button" className="mt-3 flex w-full items-center justify-between rounded-lg bg-[#1c1d22] px-3 py-2 text-xs text-[#c8c8ce]" onClick={() => setComposer((v) => !v)}>
                Schedule <ChevronDown className="size-3.5" />
              </button>
              <label className="mt-3 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-black">
                <Search className="size-3.5" />
                <input className="w-full bg-transparent text-xs outline-none placeholder:text-black/40" placeholder="Schedule" />
              </label>
              <ol className="mt-4 grid gap-2">
                {lines.map((line, index) => (
                  <li key={index} className="grid grid-cols-[16px_1fr] items-center gap-2 text-[11px] text-[#8d8d94]">
                    <span>{index + 1}</span>
                    <input
                      className="border-b border-white/10 bg-transparent text-xs text-white outline-none"
                      value={events[index] ? `${events[index].title}` : line}
                      readOnly={Boolean(events[index])}
                      onChange={(e) => setLines((prev) => prev.map((item, i) => (i === index ? e.target.value : item)))}
                    />
                  </li>
                ))}
              </ol>
            </section>
            <section className="border-t border-white/5 px-4 py-4">
              <div className="mb-2 flex items-center justify-between text-[11px] text-[#8d8d94]">
                <button type="button" onClick={() => setCursor(new Date(year, month - 1, 1))}>‹</button>
                <span>{MONTHS[month]}</span>
                <button type="button" onClick={() => setCursor(new Date(year, month + 1, 1))}>›</button>
              </div>
              <div className="grid grid-cols-7 text-center text-[10px] tracking-wide text-[#7d7d86]">
                {DOW.map((day) => <span key={day} className="py-1">{day}</span>)}
              </div>
              <div className="relative grid grid-cols-7 text-center text-[12px]">
                {cells.map((day, index) => (
                  <button
                    key={index}
                    type="button"
                    disabled={!day}
                    className={day === selected ? "relative py-2 font-semibold text-white" : "py-2 text-[#c7c7cc] disabled:text-transparent"}
                    onClick={() => day && setSelected(day)}
                  >
                    {day || ""}
                    {day === selected ? <span className="absolute inset-x-2 bottom-1 h-px bg-white" /> : null}
                  </button>
                ))}
                <div className="absolute top-1/2 left-1/2 w-28 -translate-x-1/2 rounded-xl bg-white p-2 text-left text-black shadow-lg">
                  <p className="text-lg leading-none font-semibold">{selected}</p>
                  <p className="text-[10px] text-black/60">{MONTHS[month]}</p>
                  <input
                    className="mt-1 w-full bg-transparent text-[10px] outline-none placeholder:text-black/30"
                    value={notes[key] ?? ""}
                    placeholder="Note"
                    onChange={(e) => setNotes((prev) => ({ ...prev, [key]: e.target.value }))}
                  />
                </div>
              </div>
            </section>
          </div>
          {composer && canPost ? (
            <form className="grid gap-2 border-t border-white/10 p-4 md:grid-cols-2" onSubmit={publish}>
              <input className="rounded-lg bg-[#1c1d22] px-3 py-2 text-sm outline-none" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
              <input className="rounded-lg bg-[#1c1d22] px-3 py-2 text-sm outline-none" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <input className="rounded-lg bg-[#1c1d22] px-3 py-2 text-sm outline-none" placeholder="18:00" value={time} onChange={(e) => setTime(e.target.value)} />
              <input className="rounded-lg bg-[#1c1d22] px-3 py-2 text-sm outline-none" placeholder="Place" value={place} onChange={(e) => setPlace(e.target.value)} />
              <input className="rounded-lg bg-[#1c1d22] px-3 py-2 text-sm outline-none md:col-span-2" placeholder="Detail" value={detail} onChange={(e) => setDetail(e.target.value)} />
              {formError ? <p className="text-xs text-[#e7b3b3] md:col-span-2">{formError}</p> : null}
              <button className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black md:col-span-2" type="submit">Add to schedule</button>
            </form>
          ) : null}
        </Device>

        <Device>
          <div id="monthly" className="grid md:grid-cols-[200px_minmax(0,1fr)]">
            <section className="px-4 py-4">
              <p className="text-sm text-[#bdbdc4]">Monthly {year}</p>
              <div className="mt-2 flex items-end gap-3">
                <p className="text-3xl font-semibold leading-none">{year}</p>
                <p className="pb-0.5 text-sm text-[#d0d0d6]">Weekly</p>
              </div>
              <ul className="mt-5 grid gap-1 text-[13px]">
                {["Overview", "Weekly", "Monthly", "Highlights", "Insights", "Calendar", "Planner"].map((item) => (
                  <li key={item}>
                    <button type="button" className={section === item ? "w-full rounded-lg bg-[#2a2b31] px-3 py-1.5 text-left" : "w-full px-3 py-1.5 text-left text-[#9a9aa2]"} onClick={() => setSection(item)}>
                      <span className="mr-2 inline-block size-1.5 rounded-full bg-current" />
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section className="overflow-x-auto border-t border-white/5 px-3 py-4 md:border-t-0 md:border-l">
              <div className="mb-3 flex items-center justify-end gap-2">
                <label className="flex items-center gap-2 rounded-full bg-[#1c1d22] px-3 py-1.5 text-xs text-[#9a9aa2]">
                  <Search className="size-3.5" />
                  <input className="w-24 bg-transparent outline-none" placeholder="Search" />
                </label>
                <span className="rounded-full bg-[#2a2b31] px-2 py-1 text-[10px] text-[#c8c8ce]">{section}</span>
              </div>
              <WeekGrid year={year} month={month} selected={selected} onPick={(day) => setSelected(day)} />
            </section>
          </div>
        </Device>

        <Device>
          <div id="papers" className="grid md:grid-cols-[220px_minmax(0,1fr)]">
            <section className="px-4 py-4">
              <h2 className="text-lg font-semibold">Miscellaneous</h2>
              <ul className="mt-4 grid gap-2 text-sm">
                <li className="flex items-center justify-between rounded-lg bg-[#2a2b31] px-3 py-2"><span>Stickers</span><span className="text-xs text-[#9a9aa2]">52</span></li>
                <li className="flex items-center justify-between px-3 py-1 text-[#c8c8ce]"><span>Grid / Line</span><span className="text-xs">30</span></li>
                <li className="flex items-center justify-between px-3 py-1 text-[#c8c8ce]"><span>Blank</span><span className="text-xs">43</span></li>
              </ul>
            </section>
            <section className="border-t border-white/5 px-4 py-4 md:border-t-0 md:border-l">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Stickerpaper</p>
                  <p className="text-lg font-semibold">Sticker Book</p>
                </div>
                <div className="flex gap-2 text-[11px] text-[#9a9aa2]">
                  {(["grid", "line", "dot", "blank"] as const).map((item) => (
                    <button key={item} type="button" className={paper === item ? "text-white" : ""} onClick={() => setPaper(item)}>
                      {item[0].toUpperCase() + item.slice(1)}
                    </button>
                  ))}
                  <Plus className="size-3.5" />
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Sheet kind={paper} />
                <Sheet kind={paper === "grid" ? "line" : paper} />
              </div>
              <p className="mt-4 text-sm font-semibold">Notepaper</p>
              <div className="mt-3 grid grid-cols-4 gap-3 text-center text-[11px] text-[#bdbdc4]">
                {[
                  ["Daily", CalendarDays],
                  ["Weekly", CalendarDays],
                  ["Monthly", CalendarDays],
                  ["Progress", Star],
                ].map(([label, Icon]) => (
                  <button key={String(label)} type="button" className="grid justify-items-center gap-1" onClick={() => setSection(String(label))}>
                    <span className="grid size-12 place-items-center rounded-2xl bg-[#1c1d22]">
                      <Icon className="size-5" />
                    </span>
                    {String(label)}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </Device>
      </div>

      <footer id="contents" className="mx-auto flex max-w-[980px] items-end justify-between px-6 pb-16">
        <span className="h-px w-16 bg-white/30" />
        <div className="text-right">
          <p className="text-3xl font-semibold tracking-tight">Table Contents</p>
          <a href="#papers" className="mt-3 inline-flex rounded-full bg-white px-5 py-2 text-sm font-semibold text-black">Shop Now</a>
        </div>
      </footer>

      {menu ? (
        <div className="fixed inset-0 z-30 bg-black/60">
          <div className="ml-auto h-full w-64 bg-[#16171c] p-5">
            <button type="button" aria-label="Close" onClick={() => setMenu(false)}><X className="size-4" /></button>
            <nav className="mt-6 grid gap-3 text-sm">
              <Link to="/cursos" onClick={() => setMenu(false)}>Courses</Link>
              <Link to="/materiales" onClick={() => setMenu(false)}>Homework</Link>
              <Link to="/aula" onClick={() => setMenu(false)}>Chat</Link>
              <Link to="/apps" onClick={() => setMenu(false)}>Bookmarks</Link>
            </nav>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function Device({ children }: { children: ReactNode }) {
  return (
    <section className="rounded-[32px] border border-white/10 bg-[#141518] p-2 shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
      <div className="overflow-hidden rounded-[26px] bg-[#101114]">{children}</div>
    </section>
  );
}

function Sheet({ kind }: { kind: "grid" | "line" | "dot" | "blank" }) {
  const style =
    kind === "grid"
      ? { backgroundImage: "linear-gradient(#d7d7dc 1px, transparent 1px), linear-gradient(90deg, #d7d7dc 1px, transparent 1px)", backgroundSize: "14px 14px" }
      : kind === "line"
        ? { backgroundImage: "linear-gradient(#d7d7dc 1px, transparent 1px)", backgroundSize: "100% 16px" }
        : kind === "dot"
          ? { backgroundImage: "radial-gradient(#b9b9c0 1px, transparent 1.2px)", backgroundSize: "12px 12px" }
          : undefined;
  return <div className="h-28 rounded-xl bg-[#f4f4f6]" style={style} />;
}

function WeekGrid({ year, month, selected, onPick }: { year: number; month: number; selected: number; onPick: (day: number) => void }) {
  const count = new Date(year, month + 1, 0).getDate();
  const rows: number[][] = [];
  for (let day = 1; day <= count; day += 7) {
    rows.push(Array.from({ length: 7 }, (_, i) => (day + i <= count ? day + i : 0)));
  }
  return (
    <div className="min-w-[520px]">
      <div className="grid grid-cols-[28px_repeat(7,1fr)] text-center text-[10px] text-[#8a8a92]">
        <span />
        {DOW.map((day) => <span key={day}>{day[0]}</span>)}
      </div>
      {rows.map((row, index) => (
        <div key={index} className="grid grid-cols-[28px_repeat(7,1fr)] border-t border-white/5 text-center text-[11px]">
          <span className="py-2 text-[#6e6e76]">{index + 1}</span>
          {row.map((day, cell) => (
            <button key={cell} type="button" className={day === selected ? "bg-white py-2 font-semibold text-black" : "py-2 text-[#d0d0d6]"} onClick={() => day && onPick(day)}>
              {day || ""}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: first }, () => null);
  for (let day = 1; day <= count; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
