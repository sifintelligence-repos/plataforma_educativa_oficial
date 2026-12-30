import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  MessagesSquare,
  MoreHorizontal,
  Star,
  X,
} from "lucide-react";
import { signOut } from "@/lib/auth/client";

const NAV = [
  { to: "/cursos", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/materiales", label: "Homework", icon: FolderOpen, exact: true },
  { to: "/eventos", label: "Schedule", icon: CalendarDays, exact: true },
  { to: "/cursos", label: "Courses", icon: BookOpen, exact: false },
  { to: "/aula", label: "Chat", icon: MessagesSquare, exact: true },
  { to: "/apps", label: "Bookmarks", icon: Star, exact: false },
] as const;

function onPath(pathname: string, to: string, exact: boolean) {
  if (to === "/cursos" && !exact) return pathname === "/cursos" || pathname.startsWith("/cursos/") || pathname === "/";
  if (exact) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function BootScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#2a2b31]">
      <p className="text-sm text-[#9b9ca6]">Opening…</p>
    </main>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [promo, setPromo] = useState(true);
  const [more, setMore] = useState(false);
  const coursesOn = pathname === "/" || pathname.startsWith("/cursos");

  if (pathname === "/eventos") return <>{children}</>;

  return (
    <div className="board">
      <aside className="board-col hidden flex-col px-3.5 py-5 lg:flex">
        <div className="flex items-center gap-2.5 px-2">
          <span className="grid size-9 place-items-center rounded-[10px] bg-[#4f6bff]">
            <span className="size-3.5 rounded-full border-2 border-white" />
          </span>
          <span className="text-[13px] font-semibold tracking-[0.16em]">COURSECONNECT</span>
        </div>
        <nav className="mt-8 flex flex-col gap-1" aria-label="Sections">
          {NAV.map((item) => {
            const Icon = item.icon;
            const on = item.label === "Courses" ? coursesOn : item.label === "Dashboard" ? false : onPath(pathname, item.to, item.exact);
            return (
              <Link key={item.label} to={item.label === "Dashboard" ? "/cursos" : item.to} className={on ? "nav-link is-on" : "nav-link"}>
                <Icon className="size-[18px]" strokeWidth={1.7} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto">
          {promo ? (
            <div className="relative mb-3 overflow-hidden rounded-[22px] bg-[#2a2b33] px-4 pt-7 pb-3">
              <button type="button" className="absolute top-3 right-3 text-[#9b9ca6]" aria-label="Close" onClick={() => setPromo(false)}>
                <X className="size-3.5" />
              </button>
              <p className="max-w-[9rem] text-[15px] leading-5 font-medium">Download our app</p>
              <svg viewBox="0 0 80 110" className="mt-3 h-24 w-16" aria-hidden="true">
                <rect x="8" y="4" width="64" height="100" rx="10" fill="#111217" stroke="#3a3b44" />
                <rect x="28" y="10" width="24" height="4" rx="2" fill="#2c2d36" />
                <rect x="26" y="40" width="28" height="28" rx="8" fill="#4f6bff" />
              </svg>
            </div>
          ) : null}
          <button type="button" className="nav-link w-full" onClick={() => void signOut()}>
            <LogOut className="size-[18px]" strokeWidth={1.7} />
            Log Out
          </button>
        </div>
      </aside>

      <div className="board-col min-w-0 px-5 py-5 md:px-7 md:py-6">
        {children}
      </div>

      <aside className="board-col hidden flex-col px-5 py-5 xl:flex">
        <div className="flex items-center justify-end gap-3">
          <Bell className="size-[18px] text-[#c8c9d1]" />
          <p className="text-sm font-medium">Joseph Mitchell</p>
          <span className="grid size-10 place-items-center rounded-full bg-[#6d5b4b] text-sm font-semibold">JM</span>
        </div>
        <div className="mt-7 flex items-center justify-between">
          <p className="text-[15px] font-medium">July 2023</p>
          <span className="flex gap-2 text-[#9b9ca6]">
            <ChevronLeft className="size-4" />
            <ChevronRight className="size-4" />
          </span>
        </div>
        <div className="mt-4 grid grid-cols-7 text-center text-[11px] tracking-wide text-[#8e8f99]">
          {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-7 text-center text-[13px]">
          {[12, 13, 14, 15, 16, 17, 18].map((day) => (
            <span key={day} className={day === 14 ? "font-semibold underline decoration-[#4f6bff] decoration-2 underline-offset-[6px]" : "text-[#d0d1d8]"}>
              {day}
            </span>
          ))}
        </div>
        <div className="mt-7 flex items-center justify-between">
          <p className="text-[15px] font-medium">Mentors</p>
          <span className="text-xs text-[#8e8f99]">See all</span>
        </div>
        <ul className="mt-4 grid gap-3.5">
          {[
            ["John Wilson", "UI/UX Designer", "Exp. 6 yr", "#6d5b4b"],
            ["Daniel Hill", "Test Engineer", "Exp. 6 yr", "#4d5d78"],
            ["Sofia Harris", "Python Developer", "Exp. 8 yr", "#7a5b6a"],
            ["Eva Smith", "Motion Designer", "Exp. 4 yr", "#5d6a52"],
          ].map(([name, role, exp, color]) => (
            <li key={name} className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full text-xs font-semibold" style={{ background: color }}>{name.split(" ").map((p) => p[0]).join("")}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm">{name}</span>
                <span className="block text-xs text-[#8e8f99]">{role}</span>
              </span>
              <span className="text-[11px] text-[#8e8f99]">{exp}</span>
            </li>
          ))}
        </ul>
        <div className="mt-7 flex items-center justify-between">
          <p className="text-[15px] font-medium">Learning Process</p>
          <span className="text-xs text-[#8e8f99]">See all</span>
        </div>
        <ul className="mt-4 grid gap-4">
          <li>
            <div className="mb-1.5 flex justify-between text-[13px]"><span>Python Developer</span><span className="text-[#9b9ca6]">80%</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-[#2e2f38]"><span className="block h-full rounded-full" style={{ width: "80%", background: "linear-gradient(90deg,#1ec8a5,#b6ff8a)" }} /></div>
          </li>
          <li>
            <div className="mb-1.5 flex justify-between text-[13px]"><span>Test Engineer</span><span className="text-[#9b9ca6]">60%</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-[#2e2f38]"><span className="block h-full rounded-full" style={{ width: "60%", background: "linear-gradient(90deg,#7a5cff,#d2c4ff)" }} /></div>
          </li>
        </ul>
      </aside>

      <nav className="dock glass fixed inset-x-3 bottom-3 z-20 flex lg:hidden" aria-label="Sections">
        {NAV.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const on = item.label === "Courses" ? coursesOn : item.label === "Dashboard" ? false : onPath(pathname, item.to, item.exact);
          const dest = item.label === "Dashboard" ? "/cursos" : item.to;
          return (
            <Link key={item.label} to={dest} className={on ? "nav-link is-on flex-1 flex-col px-1 text-[10px]" : "nav-link flex-1 flex-col px-1 text-[10px]"}>
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
        <button type="button" className="nav-link flex-1 flex-col px-1 text-[10px]" onClick={() => setMore(true)}>
          <MoreHorizontal className="size-4" />
          More
        </button>
      </nav>
      {more ? (
        <div className="fixed inset-0 z-30 lg:hidden">
          <button type="button" className="scrim absolute inset-0" aria-label="Close" onClick={() => setMore(false)} />
          <div className="glass absolute inset-x-3 bottom-24 p-3">
            <Link to="/aula" className="nav-link" onClick={() => setMore(false)}><MessagesSquare className="size-4" />Chat</Link>
            <Link to="/apps" className="nav-link" onClick={() => setMore(false)}><Star className="size-4" />Bookmarks</Link>
            <button type="button" className="nav-link w-full" onClick={() => void signOut()}><LogOut className="size-4" />Log Out</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
