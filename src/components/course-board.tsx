import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";

export const TRACKS = [
  { id: "all", label: "All" },
  { id: "advertising", label: "Advertising" },
  { id: "design", label: "Design" },
  { id: "marketing", label: "Marketing" },
  { id: "illustration", label: "Illustration" },
  { id: "brand", label: "Brand" },
] as const;

export type TrackId = (typeof TRACKS)[number]["id"];

const COURSES = [
  {
    id: "ux",
    track: "design" as TrackId,
    title: "UI/UX Designer",
    rating: "5.0",
    text: "An online course for those who want to delve into UX/UI design",
    start: "15 November – 17 January",
    tags: ["UI/UX", "Web"],
    price: "$1600",
    old: "",
    off: "",
    cover: "ux",
  },
  {
    id: "product-design",
    track: "design" as TrackId,
    title: "Product Design",
    rating: "4.8",
    text: "Interfaces, flows and the decisions behind a product people can use",
    start: "2 February – 28 March",
    tags: ["Product", "UI"],
    price: "$1500",
    old: "",
    off: "",
    cover: "ux",
  },
  {
    id: "python",
    track: "all" as TrackId,
    title: "Python from scratch",
    rating: "4.7",
    text: "This course provides a comprehensive introduction to the Python programming language",
    start: "15 November – 20 January",
    tags: ["Python", "Development"],
    price: "$2000",
    old: "$2400",
    off: "-17%",
    cover: "python",
  },
  {
    id: "campaigns",
    track: "advertising" as TrackId,
    title: "Campaigns that sell",
    rating: "4.6",
    text: "How a campaign is planned, written and measured from the first ad to the last click",
    start: "6 January – 18 February",
    tags: ["Ads", "Media"],
    price: "$1400",
    old: "",
    off: "",
    cover: "python",
  },
  {
    id: "media-buying",
    track: "advertising" as TrackId,
    title: "Media Buying",
    rating: "4.2",
    text: "Where the budget goes, which placement pays, and when to stop a weak ad",
    start: "18 January – 3 March",
    tags: ["Media", "Budget"],
    price: "$1550",
    old: "",
    off: "",
    cover: "python",
  },
  {
    id: "test",
    track: "all" as TrackId,
    title: "Test Engineer",
    rating: "4.1",
    text: "The course provides hands-on training in testing methodologies and techniques",
    start: "5 January – 15 February",
    tags: ["Engineering", "Testing"],
    price: "$1800",
    old: "",
    off: "",
    cover: "test",
  },
  {
    id: "growth",
    track: "marketing" as TrackId,
    title: "Growth Marketing",
    rating: "4.5",
    text: "Channels, offers and the numbers that show if a campaign is working",
    start: "10 February – 4 April",
    tags: ["Growth", "Funnels"],
    price: "$1700",
    old: "$1900",
    off: "-11%",
    cover: "test",
  },
  {
    id: "content-offers",
    track: "marketing" as TrackId,
    title: "Offers and content",
    rating: "4.6",
    text: "The message, the offer and the pages that turn attention into a signup",
    start: "14 March – 9 May",
    tags: ["Content", "Offer"],
    price: "$1250",
    old: "",
    off: "",
    cover: "ux",
  },
  {
    id: "editorial",
    track: "illustration" as TrackId,
    title: "Editorial Illustration",
    rating: "4.9",
    text: "Images for stories, covers and the pages that need a single clear idea",
    start: "20 January – 12 March",
    tags: ["Draw", "Print"],
    price: "$1200",
    old: "",
    off: "",
    cover: "ux",
  },
  {
    id: "character",
    track: "illustration" as TrackId,
    title: "Character Design",
    rating: "4.4",
    text: "Shape, pose and the details that make a character recognizable",
    start: "3 March – 21 April",
    tags: ["Character", "Sketch"],
    price: "$1300",
    old: "",
    off: "",
    cover: "python",
  },
  {
    id: "identity",
    track: "brand" as TrackId,
    title: "Brand Identity",
    rating: "4.8",
    text: "Name, mark and the rules that keep a brand the same in every place",
    start: "8 January – 26 February",
    tags: ["Identity", "Logo"],
    price: "$2100",
    old: "",
    off: "",
    cover: "test",
  },
  {
    id: "systems",
    track: "brand" as TrackId,
    title: "Brand Systems",
    rating: "4.3",
    text: "How a brand stays consistent across site, decks and campaigns",
    start: "1 April – 20 May",
    tags: ["System", "Brand"],
    price: "$1600",
    old: "$1850",
    off: "-14%",
    cover: "ux",
  },
];

export function boardCourse(id: string) {
  return COURSES.find((course) => course.id === id) ?? null;
}

export function CourseBoard({ track = "all" }: { track?: TrackId }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const list = COURSES.filter((course) => {
    const inTrack = track === "all" || course.track === track;
    const text = `${course.title} ${course.text} ${course.tags.join(" ")}`.toLowerCase();
    return inTrack && text.includes(needle);
  });

  return (
    <div>
      <div className="flex items-center gap-3">
        <h1 className="text-[1.7rem] font-semibold tracking-tight">Courses</h1>
        <label className="ml-auto flex h-11 min-w-0 flex-1 items-center gap-2 rounded-2xl bg-[#2a2b33] px-3 md:max-w-[280px]">
          <Search className="size-4 shrink-0 text-[#8d8e98]" />
          <input
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#8d8e98]"
            placeholder="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#2a2b33] text-[#c8c9d1]">
          <SlidersHorizontal className="size-4" />
        </span>
      </div>
      <div className="mt-5 flex gap-7 overflow-x-auto text-[15px]">
        {TRACKS.map((item) =>
          item.id === "all" ? (
            <Link key={item.id} to="/cursos" className={track === "all" ? "shrink-0 border-b-2 border-white pb-2 text-white" : "shrink-0 pb-2 text-[#8e8f99]"}>
              {item.label}
            </Link>
          ) : (
            <Link
              key={item.id}
              to="/cursos/tema/$track"
              params={{ track: item.id }}
              className={track === item.id ? "shrink-0 border-b-2 border-white pb-2 text-white" : "shrink-0 pb-2 text-[#8e8f99]"}
            >
              {item.label}
            </Link>
          ),
        )}
      </div>
      {list.length === 0 ? <p className="mt-8 text-sm text-[#9b9ca6]">No hay cursos en esta página.</p> : null}
      <ol className="mt-4 grid gap-3.5">
        {list.map((course) => (
          <li key={course.id} className="grid items-center gap-4 rounded-[22px] bg-[#23242c] p-3 md:grid-cols-[210px_minmax(0,1fr)_auto]">
            <Cover kind={course.cover} price={course.price} old={course.old} off={course.off} />
            <div className="min-w-0 py-1 pr-2">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[17px] font-semibold">{course.title}</h2>
                <p className="shrink-0 text-sm text-[#d5d6dc]">★ {course.rating}</p>
              </div>
              <p className="mt-1 max-w-xl text-[13px] leading-5 text-[#9b9ca6]">{course.text}</p>
              <p className="mt-3 text-[11px] text-[#8e8f99]">Start</p>
              <p className="text-[13px] text-[#c5c6ce]">{course.start}</p>
              <div className="mt-3 flex gap-2">
                {course.tags.map((tag) => (
                  <span key={tag} className="rounded-lg bg-[#1a1b21] px-2.5 py-1 text-[12px] text-[#b4b5be]">{tag}</span>
                ))}
              </div>
            </div>
            <Link
              to="/cursos/$courseId"
              params={{ courseId: course.id }}
              className="grid size-11 place-items-center justify-self-end rounded-full bg-[#4f6bff] text-white"
              aria-label={course.title}
            >
              <ArrowUpRight className="size-5" />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Cover({ kind, price, old, off }: { kind: string; price: string; old: string; off: string }) {
  return (
    <div className={`relative h-[132px] overflow-hidden rounded-[16px] ${kind === "ux" ? "bg-[#3a2a22]" : kind === "python" ? "bg-[#0c3f86]" : "bg-[#4a1020]"}`}>
      {kind === "ux" ? <Desk /> : null}
      {kind === "python" ? <Ice /> : null}
      {kind === "test" ? <Metal /> : null}
      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
        {old ? <span className="rounded-md bg-black/45 px-1.5 py-0.5 text-[11px] text-white/70 line-through">{old}</span> : null}
        <span className="rounded-md bg-black/50 px-1.5 py-0.5 text-[12px] font-semibold">{price}</span>
        {off ? <span className="rounded-md bg-[#e23b4a] px-1.5 py-0.5 text-[11px] font-semibold">{off}</span> : null}
      </div>
    </div>
  );
}

function Desk() {
  return (
    <svg viewBox="0 0 210 132" className="h-full w-full" aria-hidden="true">
      <rect width="210" height="132" fill="#2a211c" />
      <rect x="18" y="28" width="120" height="80" rx="4" fill="#c4a574" />
      <rect x="28" y="38" width="100" height="60" fill="#efe6d6" />
      <rect x="128" y="46" width="16" height="70" rx="3" transform="rotate(28 136 80)" fill="#f2c14e" />
      <rect x="146" y="54" width="8" height="48" rx="2" transform="rotate(28 150 78)" fill="#f7e7a1" />
    </svg>
  );
}

function Ice() {
  return (
    <svg viewBox="0 0 210 132" className="h-full w-full" aria-hidden="true">
      <rect width="210" height="132" fill="#06285f" />
      <polygon points="40,110 80,20 110,110" fill="#1d6dff" opacity="0.9" />
      <polygon points="90,100 130,16 168,108" fill="#7ecbff" opacity="0.85" />
      <polygon points="120,112 168,36 196,112" fill="#123e9a" />
      <path d="M104 48 h10 v8 h8 v10 h-8 v8 h-10 v-8 h-8 v-10 h8 z" fill="#e9f6ff" />
    </svg>
  );
}

function Metal() {
  return (
    <svg viewBox="0 0 210 132" className="h-full w-full" aria-hidden="true">
      <rect width="210" height="132" fill="#14080c" />
      <polygon points="20,110 100,18 130,18 50,110" fill="#c81e3a" />
      <polygon points="80,110 150,24 176,24 106,110" fill="#7a1024" />
      <polygon points="124,110 186,40 204,40 150,110" fill="#ff4d63" opacity="0.85" />
    </svg>
  );
}
