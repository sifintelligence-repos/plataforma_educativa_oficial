import { createFileRoute, Link } from "@tanstack/react-router";
import { useCampus } from "@/components/campus";
import { useIngress } from "@/components/ingress";
import { doneSet } from "@/lib/progress";

export const Route = createFileRoute("/_app/cursos/$courseId")({ component: CoursePage });

function CoursePage() {
  const { courseId } = Route.useParams();
  const { snapshot: ingress } = useIngress();
  const course = ingress?.programs.find((program) => program.id === courseId);
  const { snapshot, loading, error, reload, toggleLesson } = useCampus();
  if (!course) {
    return (
      <div className="glass p-6">
        <p>Ese programa no está publicado.</p>
        <Link to="/cursos" className="btn btn-ghost mt-4">Volver</Link>
      </div>
    );
  }
  if (loading || !snapshot) {
    return <p className="text-sm text-muted">{error ?? "Cargando el estudio…"} {error ? <button className="btn btn-ghost" type="button" onClick={reload}>Reintentar</button> : null}</p>;
  }
  const done = doneSet(snapshot.lessons);
  const finished = course.lessons.filter((lesson) => done.has(lesson.id)).length;
  const pct = course.lessons.length === 0 ? 0 : Math.round((100 * finished) / course.lessons.length);
  return (
    <div className="rise">
      <Link to="/cursos" className="text-sm text-muted underline-offset-4 hover:underline">Estudios</Link>
      <p className="kicker mt-3">{course.index}{course.level ? ` · ${course.level}` : ""}</p>
      <h1 className="mt-2 text-4xl font-light tracking-tight md:text-5xl">{course.title}</h1>
      {course.summary ? <p className="mt-3 max-w-2xl text-sm text-muted">{course.summary}</p> : null}
      <p className="mt-2 text-sm">{[course.professorName, course.hours, course.price].filter(Boolean).join(" · ")}</p>
      <div className="mt-5 flex items-center gap-3">
        <div className="track max-w-sm flex-1"><span style={{ width: `${pct}%` }} /></div>
        <span className="text-sm tabular-nums">{finished}/{course.lessons.length}</span>
      </div>
      <ol className="mt-6 grid gap-2">
        {course.lessons.map((lesson, index) => {
          const on = done.has(lesson.id);
          return (
            <li key={lesson.id} className="glass flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <span className="mono text-sm text-brass">{String(index + 1).padStart(2, "0")}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg">{lesson.title}</span>
                <span className="text-xs text-muted">{on ? "Vista" : "Pendiente"}</span>
              </span>
              <button type="button" className={on ? "btn btn-ghost" : "btn btn-ink"} onClick={() => toggleLesson(lesson.id, !on)}>
                {on ? "Marcar pendiente" : "Marcar vista"}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
