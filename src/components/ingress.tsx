import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  getIngress,
  openCampus,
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
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const inside = Boolean(snapshot?.profile && snapshot.profile.accessStatus === "en_clase");

  useEffect(() => {
    if (!user || !snapshot || inside || started.current) return;
    started.current = true;
    openCampus()
      .then(() => reload())
      .catch((err) => {
        started.current = false;
        setError(err instanceof Error ? err.message : "No pudimos abrir el campus.");
      });
  }, [user, snapshot, inside, reload]);

  if (!user || !snapshot || !inside) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <p className="text-sm text-muted">{error ?? "Entrando…"}</p>
      </main>
    );
  }

  return children;
}

