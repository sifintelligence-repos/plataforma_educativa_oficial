alter table ingress_profiles add column if not exists access_status text not null default 'pendiente';
alter table ingress_profiles add column if not exists access_code text;

update ingress_profiles
set access_status = 'en_clase'
where role in ('ceo', 'profesor');

create table if not exists entry_notices (
  id serial primary key,
  user_id text not null,
  gmail text not null,
  person_name text not null,
  phone text not null,
  study_title text not null default '',
  mailed boolean not null default false,
  mail_note text not null default '',
  created_at timestamptz not null default now()
);
