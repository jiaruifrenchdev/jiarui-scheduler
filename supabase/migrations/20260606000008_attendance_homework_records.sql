-- Attendance and homework tracking, one row per (course, student, session).
--
-- NOTE: these two tables were created by hand in the Supabase SQL editor
-- before this migration file existed. This file documents that live schema
-- (so a fresh environment ends up with the same shape) rather than having
-- created it -- the `if not exists` guards make it a no-op against the
-- existing project.
--
-- Rows are bulk-created up front by the admin course detail page's "Create
-- a record" modal -- one row per enrolled student x every session from 1 to
-- the chosen count (15 or 30), including sessions that haven't happened yet
-- -- so the grid can simply be edited (checkbox toggled) in place
-- afterward instead of being created lazily. `class_num`/`homework_num` are
-- free-text labels ("Class 01", "Homework 01", ...) rather than integers;
-- `status` is free text too, constrained by a CHECK constraint on the live
-- tables to a specific lowercase set per table (verified: attendance
-- accepts at least "present"/"absent"/"late"; homework accepts at least
-- "submitted"/"missing"/"late") -- NOT the capitalized words ("Attended",
-- "Absent", "Submitted", "Not submitted") that the live columns declare as
-- their own DEFAULT, which actually violates their own CHECK constraint.
-- The exact CHECK constraint definitions were not reproduced here (only a
-- subset of values was confirmed by testing inserts against the live
-- tables), so this migration intentionally leaves `status` unconstrained --
-- the backend (`app/courses.py`) is the source of truth for which values it
-- writes ("present"/"absent" and "submitted"/"missing").

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  class_num text not null,
  status text not null default 'absent',
  recorded_by uuid references public.profiles(id) on delete set null,
  recorded_at timestamptz not null default now()
);

create table if not exists public.homework_records (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  homework_num text not null,
  status text not null default 'missing',
  recorded_by uuid references public.profiles(id) on delete set null,
  recorded_at timestamptz not null default now()
);

create index if not exists attendance_records_course_idx on public.attendance_records(course_id);
create index if not exists homework_records_course_idx on public.homework_records(course_id);
