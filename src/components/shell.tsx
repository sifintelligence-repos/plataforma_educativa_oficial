import { useMemo, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Compass,
  FolderOpen,
  LayoutGrid,
  MessagesSquare,
  MoreHorizontal,
  Shield,
  Star,
  UserRound,
  X,
} from "lucide-react";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { PROFESSORS } from "@/lib/catalog";
import { useCampus } from "@/components/campus";
import { useIngress } from "@/components/ingress";
import { doneSet } from "@/lib/progress";

const NAV = [
  { to: "/", label: "Inicio", icon: Compass, exact: true },
  { to: "/materiales", label: "Materiales", icon: FolderOpen, exact: true },
  { to: "/eventos", label: "Agenda", icon: CalendarDays, exact: true },
  { to: "/cursos", label: "Cursos", icon: BookOpen, exact: false },
  { to: "/aula", label: "Aula", icon: MessagesSquare, exact: true },
  { to: "/apps", label: "Apps", icon: Star, exact: false },
] as const;

const MOBILE = [
  { to: "/", label: "Inicio", icon: Compass, exact: true },
  { to: "/cursos", label: "Cursos", icon: BookOpen, exact: false },
  { to: "/aula", label: "Aula", icon: MessagesSquare, exact: true },
  { to: "/apps", label: "Apps", icon: LayoutGrid, exact: false },
] as const;

function active(pathname: string, to: string, exact: boolean) {
  if (exact) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function BootScreen() {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <p className="text-sm text-muted">Abriendo el campus…</p>
    </main>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { snapshot } = useCampus();
  const { snapshot: ingress } = useIngress();
  const user = useCurrentUser();
  const role = ingress?.profile?.role;
  const [more, setMore] = useState(false);
  const [promo, setPromo] = useState(true);
  const programs = ingress?.programs ?? [];
  const done = doneSet(snapshot?.lessons ?? []);
  const now = useMemo(() => new Date(), []);
  const month = now.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
  const days = useMemo(() => monthGrid(now), [now]);

  return (
    <div className="board">
      <aside className="board-col hidden flex-col px-4 py-5 lg:flex">
        <Link to="/" className="flex items-center gap-2.5 px-2">
          <span className="grid size-9 place-items-center rounded-xl bg-[#5c6cff] text-sm font-semibold text-white">S</span>
          <span className="text-[13px] font-semibold tracking-[0.14em]">SIF CAMPUS</span>
        </Link>
        <nav className="mt-8 flex flex-col gap-1" aria-label="Secciones">
          {NAV.map((item) => {
            const on = active(pathname, item.to, item.exact);
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className={on ? "nav-link is-on" : "nav-link"}>
                <Icon className="size-[18px]" strokeWidth={1.7} />
                {item.label}
              </Link>
            );
          })}
          <Link to="/perfil" className={active(pathname, "/perfil", true) ? "nav-link is-on" : "nav-link"}>
            <UserRound className="size-[18px]" strokeWidth={1.7} />
            Perfil
          </Link>
          <Link to="/canal" className={active(pathname, "/canal", true) ? "nav-link is-on" : "nav-link"}>
            <BarChart3 className="size-[18px]" strokeWidth={1.7} />
            Canal
          </Link>
          {role === "profesor" || role === "ceo" ? (
            <Link to="/clases" className={active(pathname, "/clases", true) ? "nav-link is-on" : "nav-link"}>
              <BookOpen className="size-[18px]" strokeWidth={1.7} />
              Clases
            </Link>
          ) : null}
          {role === "ceo" ? (
            <Link to="/direccion" className={active(pathname, "/direccion", true) ? "nav-link is-on" : "nav-link"}>
              <Shield className="size-[18px]" strokeWidth={1.7} />
              Dirección
            </Link>
          ) : null}
        </nav>
        <div className="mt-auto">
          {promo ? (
            <div className="relative mb-4 overflow-hidden rounded-[1.4rem] bg-[#2a2b34] px-4 pb-4 pt-8">
              <button type="button" className="absolute top-3 right-3 text-muted" aria-label="Cerrar" onClick={() => setPromo(false)}>
                <X className="size-3.5" />
              </button>
              <p className="max-w-[8rem] text-sm leading-snug font-medium">Instalá el campus en la laptop</p>
              <div className="mt-4 h-16 w-12 rounded-xl border border-white/10 bg-[#1a1b22]" />
            </div>
          ) : null}
          <div className="px-2 text-sm text-muted">
            <UserButton />
          </div>
        </div>
      </aside>

      <div className="board-col min-w-0 px-4 py-5 md:px-7">
        <header className="mb-4 flex items-center gap-3 lg:hidden">
          <span className="grid size-9 place-items-center rounded-xl bg-[#5c6cff] text-sm font-semibold">S</span>
          <p className="text-sm font-semibold tracking-wide">SIF CAMPUS</p>
        </header>
        <div className="min-w-0">{children}</div>
      </div>

      <aside className="board-col hidden flex-col px-5 py-5 xl:flex">
        <div className="flex items-center justify-end gap-3">
          <div className="text-right">
            <p className="text-sm font-medium">{user?.displayName || "Campus"}</p>
            <p className="text-xs text-muted">{role === "ceo" ? "Dirección" : role === "profesor" ? "Profesor" : "Estudiante"}</p>
          </div>
          <span className="grid size-10 place-items-center rounded-full bg-[#3a3b46] text-sm font-semibold">
            {(user?.displayName || user?.primaryEmail || "S").charAt(0).toUpperCase()}
          </span>
        </div>
        <p className="mt-6 text-sm font-medium capitalize">{month}</p>
        <div className="mt-3 grid grid-cols-7 gap-y-2 text-center text-[11px] text-muted">
          {["D", "L", "M", "M", "J", "V", "S"].map((day, index) => (
            <span key={`${day}${index}`}>{day}</span>
          ))}
          {days.map((day, index) => (
            <span key={index} className={day === now.getDate() ? "font-semibold text-white underline decoration-[#5c6cff] decoration-2 underline-offset-4" : ""}>
              {day || ""}
            </span>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm font-medium">Mentores</p>
        </div>
        <ul className="mt-3 grid gap-3">
          {PROFESSORS.map((person) => (
            <li key={person.id} className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-[#34353f] text-xs font-semibold">{person.name.slice(0, 1)}</span>
              <span className="min-w-0">
                <span className="block text-sm">{person.name}</span>
                <span className="block truncate text-xs text-muted">{person.role}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm font-medium">Avance</p>
        </div>
        <ul className="mt-3 grid gap-3">
          {programs.slice(0, 3).map((program, index) => {
            const total = program.lessons.length;
            const n = program.lessons.filter((lesson) => done.has(lesson.id)).length;
            const pct = total === 0 ? 0 : Math.round((100 * n) / total);
            return (
              <li key={program.id}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="truncate pr-3">{program.title}</span>
                  <span className="text-muted">{pct}%</span>
                </div>
                <div className="track"><span style={{ width: `${pct}%`, background: index % 2 ? "linear-gradient(90deg,#7a5cff,#b08cff)" : "linear-gradient(90deg,#1ec8a5,#7dffa8)" }} /></div>
              </li>
            );
          })}
          {programs.length === 0 ? <li className="text-xs text-muted">Cuando el equipo publique un programa, el avance aparece acá.</li> : null}
        </ul>
      </aside>

      <nav className="dock glass fixed inset-x-3 bottom-3 z-20 flex lg:hidden" aria-label="Secciones">
        {MOBILE.map((item) => {
          const on = active(pathname, item.to, item.exact);
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className={on ? "nav-link is-on flex-1 flex-col gap-0.5 px-1 text-[10px]" : "nav-link flex-1 flex-col gap-0.5 px-1 text-[10px]"}>
              <Icon className="size-4" strokeWidth={1.7} />
              {item.label}
            </Link>
          );
        })}
        <button type="button" className="nav-link flex-1 flex-col gap-0.5 px-1 text-[10px]" onClick={() => setMore(true)}>
          <MoreHorizontal className="size-4" />
          Más
        </button>
      </nav>
      {more ? (
        <div className="fixed inset-0 z-30 lg:hidden">
          <button type="button" className="scrim absolute inset-0" aria-label="Cerrar" onClick={() => setMore(false)} />
          <div className="glass absolute inset-x-3 bottom-24 p-3">
            <Link to="/perfil" className="nav-link" onClick={() => setMore(false)}><UserRound className="size-4" />Perfil</Link>
            <Link to="/eventos" className="nav-link" onClick={() => setMore(false)}><CalendarDays className="size-4" />Agenda</Link>
            <Link to="/materiales" className="nav-link" onClick={() => setMore(false)}><FolderOpen className="size-4" />Materiales</Link>
            <Link to="/canal" className="nav-link" onClick={() => setMore(false)}><BarChart3 className="size-4" />Canal</Link>
            {role === "ceo" ? <Link to="/direccion" className="nav-link" onClick={() => setMore(false)}><Shield className="size-4" />Dirección</Link> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function monthGrid(date: Date) {
  const year = date.getFullYear();
  const monthIndex = date.getMonth();
  const first = new Date(year, monthIndex, 1).getDay();
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: first }, () => null);
  for (let day = 1; day <= count; day += 1) cells.push(day);
  return cells;
}
