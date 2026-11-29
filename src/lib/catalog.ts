import { CHANNEL_FIGURES } from "@/lib/academy.config";

export type MaterialState = "missing" | "review" | "ok";

export type Professor = {
  id: string;
  name: string;
  role: string;
  focus: string;
};

export type Course = {
  id: string;
  index: string;
  title: string;
  summary: string;
  professorId: string;
  hours: string;
  level: string;
  track: string;
  price: string;
  status: "abierta" | "pronto";
};

export type Lesson = {
  id: string;
  courseId: string;
  title: string;
  minutes: number;
};

export type Material = {
  id: string;
  courseId: string;
  title: string;
  kind: "Lectura" | "Plantilla" | "Caso";
  defaultState: MaterialState;
};

export type AcademyEvent = {
  id: string;
  title: string;
  date: string;
  time: string;
  place: string;
  detail: string;
};

export type AcademyApp = {
  id: string;
  title: string;
  promise: string;
};

export const FIRM = "Strategic Intelligence Firm";
export const COHORT = "Academia SIF";
export const TAGLINE = "Tecnología e inteligencia que mueven negocios.";

export const PROFESSORS: Professor[] = [
  {
    id: "exequiel",
    name: "Exequiel",
    role: "Desarrollador Full Stack",
    focus: "Python, web, datos y sistemas",
  },
  {
    id: "dante",
    name: "Dante",
    role: "COO · Inteligencia",
    focus: "Informes, OSINT y operación",
  },
  {
    id: "alan",
    name: "Alan",
    role: "CMO · Marketing y Academia",
    focus: "Marca, campañas y catálogo",
  },
  {
    id: "gabi",
    name: "Gabi",
    role: "Closer de ventas",
    focus: "Prospección y cierre consultivo",
  },
];

export const COURSES: Course[] = [];
export const LESSONS: Lesson[] = [];
export const MATERIALS: Material[] = [];
export const EVENTS: AcademyEvent[] = [];

export const APPS: AcademyApp[] = [
  { id: "briefing", title: "Informe ejecutivo", promise: "Una página con pregunta, juicio, evidencia y límite." },
  { id: "atlas", title: "Matriz de decisión", promise: "Dos ejes para ordenar una alternativa de negocio." },
  { id: "fuentes", title: "Cuaderno OSINT", promise: "Fichas de fuentes públicas, con grado de confianza." },
  { id: "indicadores", title: "Tablero de métricas", promise: "Lo que el equipo mira cada semana." },
];

export const SEED_DONE = [
  "python-1",
  "python-2",
  "html-1",
  "html-2",
  "html-3",
  "html-4",
  "informes-1",
  "react-1",
];

export const SEED_MESSAGES: { professorId: string; sender: "student" | "professor"; body: string }[] = [
  {
    professorId: "exequiel",
    sender: "professor",
    body: "Vi el proyecto de Python. La API responde. Falta el despliegue y un README que otro del equipo pueda seguir.",
  },
  {
    professorId: "exequiel",
    sender: "student",
    body: "Lo dejo publicado esta semana. ¿Lo revisamos antes de la entrega del 9 de diciembre?",
  },
  {
    professorId: "dante",
    sender: "professor",
    body: "El informe competitivo todavía no tiene contraste. Una fuente sola no cierra. Traé la ficha a la clínica del 25.",
  },
];

export type BriefingNote = {
  question: string;
  judgment: string;
  evidence: string;
  caveat: string;
  audience: string;
};

export type AtlasNote = {
  x: string;
  y: string;
  q1: string;
  q2: string;
  q3: string;
  q4: string;
};

export type SourceItem = { id: string; name: string; grade: string; note: string };
export type FuentesNote = { items: SourceItem[] };

export type IndicatorItem = { id: string; name: string; status: "ok" | "watch" | "alert"; note: string };
export type IndicadoresNote = { items: IndicatorItem[] };

export const DEFAULT_BRIEFING: BriefingNote = {
  question: "¿Conviene abrir la preinscripción de Inteligencia Estratégica antes de cerrar la entrega de Python?",
  judgment: "Sí, si el objetivo es que los informes de diciembre citen más de una fuente.",
  evidence: "La ficha de fuente y el caso de informe competitivo siguen fuera de carpeta. La clínica es el 25 de noviembre.",
  caveat: "No confirma cupo ni el precio final. El catálogo marca un rango de $65.000 a $120.000 por alumno.",
  audience: "Alan · Academia y Dante · Inteligencia",
};

export const DEFAULT_ATLAS: AtlasNote = {
  x: "Poco alcance  →  alcance cerrado",
  y: "Poco presupuesto  →  presupuesto holgado",
  q1: "Landing de presencia inicial",
  q2: "Sitio institucional con varias secciones",
  q3: "Postergar y diagnosticar",
  q4: "Prometer un sistema sin alcance",
};

export const DEFAULT_FUENTES: FuentesNote = {
  items: [
    { id: "s1", name: "Sitio público de la firma", grade: "A", note: "Fuente propia. Citable." },
    { id: "s2", name: "Catálogo de pricing, octubre 2026", grade: "B", note: "Valores orientativos, no cierre." },
    { id: "s3", name: "Comentario sin autor", grade: "F", note: "No entra al informe." },
  ],
};

export const DEFAULT_INDICADORES: IndicadoresNote = {
  items: [
    { id: "i1", name: "Programas con preinscripción abierta", status: "ok", note: "17 abiertos. Rust sigue en preparación." },
    { id: "i2", name: "Materiales fuera de carpeta", status: "watch", note: "Informe, OSINT, React, kernel y agentes." },
    { id: "i3", name: "Proyecto Python desplegado", status: "alert", note: "La API responde. Falta publicarlo." },
    { id: "i4", name: "Puestos cubiertos", status: "watch", note: "7 de 34. Próxima ventana: abril." },
  ],
};

export const CHANNEL = {
  name: "Canal SIF",
  handle: "@StrategicIntelligenceFiirm",
  youtube: "https://www.youtube.com/@StrategicIntelligenceFiirm",
  subscribers: CHANNEL_FIGURES.subscribers,
  views28: CHANNEL_FIGURES.views28,
  hours: CHANNEL_FIGURES.hours,
  retention: CHANNEL_FIGURES.retention,
  series: CHANNEL_FIGURES.series,
  videos: CHANNEL_FIGURES.videos,
};

export function professorById(id: string) {
  return PROFESSORS.find((p) => p.id === id);
}

export function courseById(id: string) {
  return COURSES.find((c) => c.id === id);
}

export function lessonsFor(courseId: string) {
  return LESSONS.filter((l) => l.courseId === courseId);
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function formatDay(iso: string) {
  const [, m, d] = iso.split("-").map(Number);
  return { day: String(d).padStart(2, "0"), month: MONTHS[(m ?? 1) - 1] ?? "" };
}

export function daysUntil(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, (m ?? 1) - 1, d);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - start.getTime()) / 86400000);
}

export function stateLabel(state: MaterialState) {
  if (state === "ok") return "En tu carpeta";
  if (state === "review") return "En revisión";
  return "Falta";
}

export function nextMaterialState(state: MaterialState): MaterialState {
  if (state === "missing") return "review";
  if (state === "review") return "ok";
  return "missing";
}

export function materialAction(state: MaterialState) {
  if (state === "missing") return "Pasar a revisión";
  if (state === "review") return "Ya está en mi carpeta";
  return "Marcar que falta";
}
