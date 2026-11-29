alter table ingress_profiles add column if not exists phone text;

create table if not exists academy_programs (
  id text primary key,
  title text not null,
  summary text not null default '',
  track text not null default '',
  level text not null default '',
  hours text not null default '',
  price text not null default '',
  status text not null default 'abierta',
  professor_name text not null default '',
  sort_index integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists academy_lessons (
  id text primary key,
  program_id text not null,
  title text not null,
  position integer not null
);
