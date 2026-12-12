-- Exams board: everyone can read, only logged-in teachers can write (checked in the Server Actions).
create table if not exists exams (
  id          serial primary key,
  subject     text not null,
  class_name  text not null,
  exam_date   date not null,
  notes       text not null default '',
  updated_by  text not null default '',
  created_at  timestamptz not null default now()
);
