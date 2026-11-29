import { createContext, useCallback, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { signOut } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  getIngress,
  redeemAccess,
  saveIntake,
  type IngressSnapshot,
} from "@/lib/ingress.functions";

type IngressContextValue = {
  snapshot: IngressSnapshot | null;
  reload: () => void;
};

const IngressContext = createContext<IngressContextValue | null>(null);

export function useIngress() {
  const value = useContext(IngressContext);
  if (!value) throw new Error("Ingress fuera de lugar");
  return value;
}

export function IngressProvider({ children }: { children: ReactNode }) {
  const { user } = useCurrentUserState();
  const [snapshot, setSnapshot] = useState<IngressSnapshot | null>(null);
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getIngress()
      .then((data) => {
        if (!cancelled) setSnapshot(data);
      })
      .catch(() => {
        if (!cancelled) setSnapshot({ profile: null, classes: [], events: [], contacts: [], people: [], programs: [], notices: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, tick]);

  const value = useMemo(() => ({ snapshot, reload }), [snapshot, reload]);
  return <IngressContext.Provider value={value}>{children}</IngressContext.Provider>;
}

export function IngressGate({ children }: { children: ReactNode }) {
  const { user } = useCurrentUserState();
  const { snapshot, reload } = useIngress();

  if (!user || !snapshot) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <p className="text-sm text-muted">Abriendo el ingreso…</p>
      </main>
    );
  }

  const profile = snapshot.profile;
  const needsIntake =
    !profile ||
    profile.phone.length < 8 ||
    profile.age < 10 ||
    (profile.role === "estudiante" &&
      snapshot.programs.length > 0 &&
      !snapshot.programs.some((program) => program.id === profile.studyId));

  if (needsIntake) {
    return (
      <Intake
        email={user.primaryEmail ?? ""}
        programs={snapshot.programs}
        onDone={reload}
      />
    );
  }

  if (profile.role === "estudiante" && profile.accessStatus !== "en_clase") {
    return <AccessHold status={profile.accessStatus} onDone={reload} />;
  }

  return children;
}

function AccessHold({ status, onDone }: { status: "pendiente" | "autorizado" | "en_clase"; onDone: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const id = window.setInterval(onDone, 8000);
    return () => window.clearInterval(id);
  }, [onDone]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await redeemAccess({ data: { code } });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se abrió la clase.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <form className="glass w-full max-w-md p-6 md:p-8" onSubmit={onSubmit}>
        <p className="kicker">Autorización</p>
        <h1 className="mt-2 text-4xl font-light tracking-tight">Todavía no entrás a clase</h1>
        {status === "pendiente" ? (
          <p className="mt-3 text-sm text-muted">
            Avisamos a dirección. El CEO tiene que autorizarte y pasarte el código único de quien maneja la plataforma.
          </p>
        ) : (
          <p className="mt-3 text-sm text-muted">Dirección ya autorizó. Pegá el código que te dieron.</p>
        )}
        <label className="mt-5 grid gap-1 text-sm">
          Código de clase
          <input className="field mono uppercase" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" disabled={status === "pendiente"} />
        </label>
        {error ? <p className="mt-3 text-sm text-brass">{error}</p> : null}
        <button className="btn btn-ink mt-4" type="submit" disabled={pending || status === "pendiente"}>
          {pending ? "Comprobando…" : "Entrar a mi clase"}
        </button>
        <button className="btn btn-ghost mt-2" type="button" onClick={onDone}>
          Actualizar
        </button>
        <button className="btn btn-ghost mt-2" type="button" onClick={() => void signOut()}>
          Salir
        </button>
      </form>
    </main>
  );
}

function Intake({
  email,
  programs,
  onDone,
}: {
  email: string;
  programs: IngressSnapshot["programs"];
  onDone: () => void;
}) {
  const account = email.trim().toLowerCase();
  const [gmail, setGmail] = useState(account);
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [studyId, setStudyId] = useState(programs[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await saveIntake({ data: { gmail, phone, age: Number(age), studyId } });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se guardó la ficha.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <form className="glass w-full max-w-md p-6 md:p-8" onSubmit={onSubmit}>
        <p className="kicker">Ficha</p>
        <h1 className="mt-2 text-4xl font-light tracking-tight">Antes de entrar</h1>
        <p className="mt-3 text-sm text-muted">Gmail, teléfono, edad y el programa que vas a estudiar.</p>
        <label className="mt-5 grid gap-1 text-sm">
          Gmail
          <input className="field" type="email" value={gmail} onChange={(e) => setGmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="mt-3 grid gap-1 text-sm">
          Teléfono
          <input className="field" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="11 5555 5555" />
        </label>
        <label className="mt-3 grid gap-1 text-sm">
          Edad
          <input className="field" value={age} onChange={(e) => setAge(e.target.value)} inputMode="numeric" />
        </label>
        <label className="mt-3 grid gap-1 text-sm">
          Qué vas a estudiar
          {programs.length === 0 ? (
            <p className="paper px-3 py-3 text-sm text-muted">El equipo todavía no cargó programas. Sin eso no se puede elegir.</p>
          ) : (
            <select className="field" value={studyId} onChange={(e) => setStudyId(e.target.value)}>
              {programs.map((program) => (
                <option key={program.id} value={program.id}>{program.title}</option>
              ))}
            </select>
          )}
        </label>
        {error ? <p className="mt-3 text-sm text-brass">{error}</p> : null}
        <button className="btn btn-ink mt-4" type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Entrar al campus"}
        </button>
        <button className="btn btn-ghost mt-2" type="button" onClick={() => void signOut()}>
          Salir
        </button>
      </form>
    </main>
  );
}
