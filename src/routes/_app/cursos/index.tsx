import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import { useCampus } from "@/components/campus";
import { useIngress } from "@/components/ingress";
import { doneSet } from "@/lib/progress";

export const Route = createFileRoute("/_app/cursos/")({ component: CoursesPage });

const COVERS = ["#2146b5", "#7a1d3a", "#123c4a", "#3a2a78", "#1d4d3a", "#5a3418"];

function CoursesPage() {
  const { snapshot, loading, error, reload } = useCampus();
  const { snapshot: ingress } = useIngress();
  const programs = ingress?.programs ?? [];
  const tracks = useMemo(() => ["Todos", ...new Set(programs.map((course) => course.track).filter(Boolean))], [programs]);
  const [track, setTrack] = useState("Todos");
  const [query, setQuery] = useState("");
  if (loading || !snapshot) {
    return <p className="text-sm text-muted">{error ?? "Cargando cursos…"} {error ? <button className="btn btn-ghost" onClick={reload} type="button">Reintentar</button> : null}</p>;
  }
  const done = doneSet(snapshot.lessons);
  const list = programs.filter((course) => {
    const inTrack = track === "Todos" || course.track === track;
    const text = `${course.title} ${course.summary} ${course.professorName}`.toLowerCase();
    return inTrack && text.includes(query.trim().toLowerCase());
  });
  return (
    <div className="rise">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Cursos</h1>
        <label className="ml-auto flex min-w-48 flex-1 items-center gap-2 rounded-2xl bg-[#2a2b33] px-3 py-2.5 md:max-w-sm">
          <Search className="size-4 text-muted" />
          <input className="w-full bg-transparent text-sm outline-none placeholder:text-muted" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar" />
        </label>
        <span className="grid size-10 place-items-center rounded-2xl bg-[#2a2b33] text-muted"><SlidersHorizontal className="size-4" /></span>
      </div>
      <div className="mt-5 flex gap-5 overflow-x-auto">
        {tracks.map((item) => (
          <button key={item} type="button" className={item === track ? "tab is-on shrink-0" : "tab shrink-0"} onClick={() => setTrack(item)}>
            {item === "Todos" ? "Todos" : item}
          </button>
        ))}
      </div>
      {programs.length === 0 ? (
        <p className="mt-8 text-sm text-muted">El equipo todavía no publicó cursos. Dirección los carga desde su mesa.</p>
      ) : null}
      <ol className="mt-4 grid gap-3">
        {list.map((course, index) => {
          const finished = course.lessons.filter((lesson) => done.has(lesson.id)).length;
          const pct = course.lessons.length === 0 ? 0 : Math.round((100 * finished) / course.lessons.length);
          return (
            <li key={course.id} className="grid items-center gap-4 rounded-[1.3rem] bg-[#262730] p-3 md:grid-cols-[13.5rem_minmax(0,1fr)_auto]">
              <div className="cover" style={{ background: `linear-gradient(145deg, ${COVERS[index % COVERS.length]}, #111218 80%)` }}>
                <span>{course.price || "A definir"}</span>
              </div>
              <div className="min-w-0 px-1 py-1">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold tracking-tight">{course.title}</h2>
                  <p className="shrink-0 text-sm text-muted">{pct}%</p>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{course.summary || "Programa publicado por el equipo."}</p>
                <p className="mt-3 text-xs text-muted">{course.professorName ? course.professorName : "Equipo SIF"} · {course.hours || "horario a confirmar"}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[course.track, course.level].filter(Boolean).map((tag) => (
                    <span key={tag} className="rounded-lg bg-[#1c1d24] px-2.5 py-1 text-xs text-muted">{tag}</span>
                  ))}
                </div>
              </div>
              <Link to="/cursos/$courseId" params={{ courseId: course.id }} className="grid size-11 place-items-center justify-self-end rounded-full bg-[#5c6cff] text-white" aria-label={`Abrir ${course.title}`}>
                <ArrowUpRight className="size-5" />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
