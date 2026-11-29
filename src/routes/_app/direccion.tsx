import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useIngress } from "@/components/ingress";
import { adminUpdatePerson, authorizeEntry, publishProgram, readDocument, reviewPayment } from "@/lib/ingress.functions";
import type { IngressPerson, PublishedProgram } from "@/lib/ingress.functions";

export const Route = createFileRoute("/_app/direccion")({ component: DirectionPage });

function DirectionPage() {
  const { snapshot, reload } = useIngress();
  const [doc, setDoc] = useState<{ name: string; dataUrl: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (snapshot?.profile?.role !== "ceo") {
    return <p className="text-sm text-muted">Esta sala es solo de dirección.</p>;
  }

  async function review(userId: string, status: "verificado" | "rechazado") {
    setError(null);
    try {
      await reviewPayment({ data: { userId, status } });
      reload();
    } catch {
      setError("No se guardó la revisión.");
    }
  }

  async function openDoc(userId: string) {
    setError(null);
    try {
      const file = await readDocument({ data: { userId } });
      if (!file.dataUrl) {
        setError("Esa persona no subió documento.");
        return;
      }
      setDoc(file);
    } catch {
      setError("No se abrió el documento.");
    }
  }

  return (
    <div className="rise">
      <p className="kicker">Dirección</p>
      <h1 className="mt-2 font-serif text-4xl md:text-5xl">Admin total</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Cambiá rol, programa y pago. Los Gmail que entran siempre como CEO se fijan en la configuración de los desarrolladores.
      </p>
      {error ? <p className="mt-3 text-sm text-brass">{error}</p> : null}
      <section className="glass mt-5 p-5">
        <p className="kicker">Avisos de ingreso</p>
        {snapshot.notices.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Cuando alguien complete la ficha, el aviso queda acá y también se manda a tu Gmail.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {snapshot.notices.map((notice) => (
              <li key={notice.id} className="border-t border-white/10 pt-3 text-sm first:border-0 first:pt-0">
                <p className="font-medium">{notice.name}</p>
                <p className="text-muted">{notice.gmail} · {notice.phone} · {notice.studyTitle || "sin programa"}</p>
                <p className="mono mt-1 text-[11px] text-brass">{notice.mailed ? "Mail enviado" : notice.mailNote}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <PublishForm onSaved={reload} onError={setError} />
      <ul className="mt-5 grid gap-3">
        {snapshot.people.filter((person) => person.gmail !== snapshot.profile?.gmail).length === 0 ? (
          <li className="text-sm text-muted">Todavía no hay otras cuentas. Cuando alguien entre con su Gmail, aparece acá.</li>
        ) : null}
        {snapshot.people
          .filter((person) => person.gmail !== snapshot.profile?.gmail)
          .map((person) => (
          <PersonCard
            key={person.userId}
            person={person}
            programs={snapshot.programs}
            onSaved={reload}
            onError={setError}
            onReview={review}
            onDoc={openDoc}
          />
        ))}
      </ul>
      {doc ? (
        <div className="fixed inset-0 z-40 grid place-items-center px-4">
          <button type="button" className="scrim absolute inset-0" aria-label="Cerrar" onClick={() => setDoc(null)} />
          <div className="glass relative max-h-[80vh] max-w-lg overflow-auto p-4">
            <p className="text-sm">{doc.name}</p>
            <img src={doc.dataUrl} alt="Documento de identidad" className="mt-3 max-h-[60vh] rounded-xl" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PublishForm({ onSaved, onError }: { onSaved: () => void; onError: (message: string | null) => void }) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [professorName, setProfessorName] = useState("");
  const [price, setPrice] = useState("");
  const [lessons, setLessons] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    onError(null);
    try {
      await publishProgram({ data: { title, summary, professorName, price, lessons } });
      setTitle("");
      setSummary("");
      setProfessorName("");
      setPrice("");
      setLessons("");
      onSaved();
    } catch (err) {
      onError(err instanceof Error ? err.message : "No se publicó el programa.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="glass mt-5 grid gap-3 p-5" onSubmit={onSubmit}>
      <p className="kicker">Programa del equipo</p>
      <p className="text-sm text-muted">Acá se carga lo real. Una lección por línea.</p>
      <label className="grid gap-1 text-sm">Nombre<input className="field" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label className="grid gap-1 text-sm">De qué se trata<input className="field" value={summary} onChange={(e) => setSummary(e.target.value)} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">Profesor<input className="field" value={professorName} onChange={(e) => setProfessorName(e.target.value)} /></label>
        <label className="grid gap-1 text-sm">Precio<input className="field" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
      </div>
      <label className="grid gap-1 text-sm">
        Lecciones
        <textarea className="field min-h-28" value={lessons} onChange={(e) => setLessons(e.target.value)} placeholder={"Clase 1\nClase 2"} />
      </label>
      <button className="btn btn-ink" type="submit" disabled={pending}>{pending ? "Publicando…" : "Publicar programa"}</button>
    </form>
  );
}

function PersonCard({
  person,
  programs,
  onSaved,
  onError,
  onReview,
  onDoc,
}: {
  person: IngressPerson;
  programs: PublishedProgram[];
  onSaved: () => void;
  onError: (message: string | null) => void;
  onReview: (userId: string, status: "verificado" | "rechazado") => void;
  onDoc: (userId: string) => void;
}) {
  const [role, setRole] = useState(person.role);
  const [courseId, setCourseId] = useState(person.studyId ?? person.teaches ?? programs[0]?.id ?? "");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const study = programs.find((program) => program.id === (person.studyId ?? person.teaches));

  async function save() {
    setPending(true);
    onError(null);
    try {
      await adminUpdatePerson({ data: { userId: person.userId, role, courseId } });
      onSaved();
    } catch (err) {
      onError(err instanceof Error ? err.message : "No se guardó el cambio.");
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="glass p-5">
      <p className="font-medium">{person.name}</p>
      <p className="text-sm text-muted">
        {person.gmail}
        {person.age > 0 ? ` · ${person.age} años` : ""}
      </p>
      <p className="mt-1 text-sm">
        {study?.title ?? "Sin programa"} · {person.role === "estudiante" ? (person.accessStatus === "en_clase" ? "en clase" : person.accessStatus === "autorizado" ? "código cargado" : "esperando autorización") : person.role}
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Rol
          <select className="field" value={role} onChange={(e) => setRole(e.target.value as IngressPerson["role"])}>
            <option value="estudiante">Estudiante</option>
            <option value="profesor">Profesor</option>
            <option value="ceo">CEO</option>
          </select>
        </label>
        {role === "ceo" ? null : (
          <label className="grid gap-1 text-sm">
            {role === "profesor" ? "Materia" : "Programa"}
            <select className="field" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {programs.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {person.role === "estudiante" && person.accessStatus !== "en_clase" ? (
        <div className="mt-3 grid gap-2">
          <label className="grid gap-1 text-sm">
            Código único de la plataforma
            <input className="field mono uppercase" value={code} onChange={(e) => setCode(e.target.value)} placeholder="El que te pasa quien maneja la plataforma" />
          </label>
          {person.accessCode ? <p className="mono text-xs text-brass">Código vigente: {person.accessCode}</p> : null}
          <button
            type="button"
            className="btn btn-ink"
            disabled={pending}
            onClick={() => {
              setPending(true);
              onError(null);
              void authorizeEntry({ data: { userId: person.userId, code } })
                .then(() => onSaved())
                .catch((err) => onError(err instanceof Error ? err.message : "No se autorizó."))
                .finally(() => setPending(false));
            }}
          >
            Autorizar ingreso
          </button>
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-ink" disabled={pending} onClick={() => void save()}>
          {pending ? "Guardando…" : "Guardar"}
        </button>
        {person.role === "estudiante" && person.paymentStatus !== "verificado" ? (
          <button type="button" className="btn btn-ghost" onClick={() => onReview(person.userId, "verificado")}>
            Marcar pago real
          </button>
        ) : null}
        {person.role === "estudiante" && person.paymentStatus === "en_revision" ? (
          <button type="button" className="btn btn-ghost" onClick={() => onReview(person.userId, "rechazado")}>
            Rechazar
          </button>
        ) : null}
        {person.hasDocument ? (
          <button type="button" className="btn btn-ghost" onClick={() => onDoc(person.userId)}>
            Ver documento
          </button>
        ) : null}
      </div>
    </li>
  );
}
