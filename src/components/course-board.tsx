import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";

const COURSES = [
  {
    id: "ux",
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
    id: "python",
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
    id: "test",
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
] as const;

export function CourseBoard() {
  return (
    <div>
      <div className="flex items-center gap-3">
        <h1 className="text-[1.7rem] font-semibold tracking-tight">Courses</h1>
        <label className="ml-auto flex h-11 min-w-0 flex-1 items-center gap-2 rounded-2xl bg-[#2a2b33] px-3 md:max-w-[280px]">
          <Search className="size-4 shrink-0 text-[#8d8e98]" />
          <input className="w-full bg-transparent text-sm outline-none placeholder:text-[#8d8e98]" placeholder="Search" readOnly />
        </label>
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#2a2b33] text-[#c8c9d1]">
          <SlidersHorizontal className="size-4" />
        </span>
      </div>
      <div className="mt-5 flex gap-7 text-[15px]">
        {["All", "Advertising", "Design", "Marketing", "Illustration", "Brand"].map((tab) => (
          <span key={tab} className={tab === "All" ? "border-b-2 border-white pb-2 text-white" : "pb-2 text-[#8e8f99]"}>
            {tab}
          </span>
        ))}
      </div>
      <ol className="mt-4 grid gap-3.5">
        {COURSES.map((course) => (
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
            <span className="grid size-11 place-items-center justify-self-end rounded-full bg-[#4f6bff] text-white" aria-hidden="true">
              <ArrowUpRight className="size-5" />
            </span>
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
