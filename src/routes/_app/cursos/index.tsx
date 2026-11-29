import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCampus } from "@/components/campus";
import { useIngress } from "@/components/ingress";
import { doneSet } from "@/lib/progress";

export const Route = createFileRoute("/_app/cursos/")({ component: CoursesPage });

function CoursesPage() {
  const { snapshot, loading, error, reload } = useCampus();
  const { snapshot: ingress } = useIngress();
  const programs = ingress?.programs ?? [];
  const tracks = useMemo(() => ["Todos", ...new Set(programs.map((course) => course.track).filter(Boolean))], [programs]);
  const [track, setTrack] = useState("Todos");
  if (loading || !snapshot) {
    return <p className="text-sm text-muted">{error ?? "Cargando estudios…"} {error ? <button className="btn btn-ghost" onClick={reload} type="button">Reintentar</button> : null}</p>;
  }
  const done = doneSet(snapshot.lessons);
  const list = programs.filter((course) => track === "Todos" || course.track === track);
  return (
    <div className="rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Catálogo</p>
          <h1 className="mt-2 text-4xl font-light tracking-tight md:text-5xl">Programas</h1>
        </div>
        <p className="pill"><i />{String(list.length).padStart(2, "0")} publicados</p>
      </div>
      {programs.length === 0 ? (
        <p className="glass mt-5 p-5 text-sm text-muted">El equipo todavía no publicó programas. Dirección los carga desde su mesa.</p>
      ) : null}
      {tracks.length > 1 ? (
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {tracks.map((item) => (
            <button key={item} type="button" className={item === track ? "btn btn-ink shrink-0" : "btn btn-ghost shrink-0"} onClick={() => setTrack(item)}>
              {item}
            </button>
          ))}
        </div>
      ) : null}
      <ol className="glass mt-4 divide-y divide-white/8">
        {list.map((course) => {
          const ids = new Set(course.lessons.map((lesson) => lesson.id));
          const finished = [...ids].filter((id) => done.has(id)).length;
          const pct = course.lessons.length === 0 ? 0 : Math.round((100 * finished) / course.lessons.length);
          return (
            <li key={course.id}>
              <Link to="/cursos/$courseId" params={{ courseId: course.id }} className="group grid gap-3 p-4 transition-colors hover:bg-white/3 sm:grid-cols-[3.5rem_1fr_8rem] sm:items-center sm:px-5">
                <span className="mono text-sm text-brass">{course.index}</span>
                <span className="min-w-0">
                  <span className="block text-lg font-medium tracking-tight group-hover:text-brass">{course.title}</span>
                  <span className="mt-1 block text-sm text-muted">{[course.professorName, course.level, course.hours].filter(Boolean).join(" · ") || course.summary}</span>
                </span>
                <span className="sm:text-right">
                  <span className="mono block text-xs tabular-nums">{pct}%</span>
                  <span className="mt-1 block text-xs text-muted">{course.price || "Sin precio"}</span>
                  <span className="track mt-2"><span style={{ width: `${pct}%` }} /></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
