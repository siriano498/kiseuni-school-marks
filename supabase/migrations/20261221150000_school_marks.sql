create type public.staff_role as enum ('admin', 'teacher');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role public.staff_role not null default 'teacher',
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  admission_no text not null unique,
  class_name text not null,
  created_at timestamptz not null default now()
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table public.marks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete restrict,
  academic_year smallint not null default extract(year from now())::smallint check (academic_year between 2000 and 2100),
  term smallint not null check (term between 1 and 3),
  score smallint check (score between 0 and 100),
  updated_at timestamptz not null default now(),
  unique (student_id, subject_id, academic_year, term)
);

create table public.mark_approvals (
  id uuid primary key default gen_random_uuid(),
  class_name text not null,
  academic_year smallint not null check (academic_year between 2000 and 2100),
  term smallint not null check (term between 1 and 3),
  approved_by uuid not null references public.profiles (id),
  approved_at timestamptz not null default now(),
  unique (class_name, academic_year, term)
);

create or replace function public.handle_new_school_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'School Staff'
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created_school_profile
  after insert on auth.users
  for each row execute procedure public.handle_new_school_profile();

create or replace function public.is_active_school_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and is_active
  );
$$;

create or replace function public.is_school_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and is_active and role = 'admin'
  );
$$;

create or replace function public.invalidate_mark_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  affected_student uuid;
  affected_year smallint;
  affected_term smallint;
  affected_class text;
begin
  if tg_op <> 'INSERT' then
    affected_student := old.student_id;
    affected_year := old.academic_year;
    affected_term := old.term;
    select class_name into affected_class from public.students where id = affected_student;
    if affected_class is not null then
      delete from public.mark_approvals
      where class_name = affected_class
        and academic_year = affected_year
        and term = affected_term;
    end if;
  end if;

  if tg_op <> 'DELETE' then
    affected_student := new.student_id;
    affected_year := new.academic_year;
    affected_term := new.term;
    select class_name into affected_class from public.students where id = affected_student;
    if affected_class is not null then
      delete from public.mark_approvals
      where class_name = affected_class
        and academic_year = affected_year
        and term = affected_term;
    end if;
  end if;

  return null;
end;
$$;

create trigger marks_invalidate_approval
  after insert or update or delete on public.marks
  for each row execute procedure public.invalidate_mark_approval();

create or replace function public.invalidate_student_class_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.mark_approvals where class_name in (old.class_name, new.class_name);
  return null;
end;
$$;

create trigger students_invalidate_class_approval
  after update of class_name on public.students
  for each row
  when (old.class_name is distinct from new.class_name)
  execute procedure public.invalidate_student_class_approval();

alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.subjects enable row level security;
alter table public.marks enable row level security;
alter table public.mark_approvals enable row level security;

create policy "Staff can read their own profile; admins can read all profiles"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_school_admin()));
create policy "Admins can manage profiles"
  on public.profiles for all to authenticated
  using ((select public.is_school_admin()))
  with check ((select public.is_school_admin()));

create policy "Active staff can read students"
  on public.students for select to authenticated
  using ((select public.is_active_school_staff()));
create policy "Admins can manage students"
  on public.students for all to authenticated
  using ((select public.is_school_admin()))
  with check ((select public.is_school_admin()));

create policy "Active staff can read subjects"
  on public.subjects for select to authenticated
  using ((select public.is_active_school_staff()));
create policy "Admins can manage subjects"
  on public.subjects for all to authenticated
  using ((select public.is_school_admin()))
  with check ((select public.is_school_admin()));

create policy "Active staff can read marks"
  on public.marks for select to authenticated
  using ((select public.is_active_school_staff()));
create policy "Active staff can enter marks"
  on public.marks for insert to authenticated
  with check ((select public.is_active_school_staff()));
create policy "Active staff can edit marks"
  on public.marks for update to authenticated
  using ((select public.is_active_school_staff()))
  with check ((select public.is_active_school_staff()));
create policy "Admins can delete marks"
  on public.marks for delete to authenticated
  using ((select public.is_school_admin()));

create policy "Active staff can read approvals"
  on public.mark_approvals for select to authenticated
  using ((select public.is_active_school_staff()));
create policy "Admins can approve marks"
  on public.mark_approvals for insert to authenticated
  with check ((select public.is_school_admin()) and approved_by = (select auth.uid()));
create policy "Admins can revoke approvals"
  on public.mark_approvals for delete to authenticated
  using ((select public.is_school_admin()));

insert into public.subjects (name) values
  ('English'), ('Mathematics'), ('Science'), ('Social Studies'), ('Creative Arts')
on conflict (name) do nothing;

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.students, public.subjects to authenticated;
grant select, insert, update, delete on public.marks to authenticated;
grant select, insert, delete on public.mark_approvals to authenticated;
grant execute on function public.is_active_school_staff() to authenticated;
grant execute on function public.is_school_admin() to authenticated;
