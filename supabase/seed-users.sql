-- CAMPUSTA administrator account. Run in Supabase → SQL Editor (after schema.sql).
-- Other accounts are created through /register with a @uspf.edu.ph address.
-- Safe to re-run: existing rows with the same id are updated in place.

begin;

insert into public.campusta_users
  (id, name, school_or_employee_id, email, role, course_or_department, year_level, contact, avatar)
values
  ('u-admin', 'Alyssa Cordero', 'EMP-1001', 'alyssa.cordero@campusta.demo', 'admin', 'CCS Administration', '—', '0917 000 0001', 'AC')
on conflict (id) do update set
  name = excluded.name,
  school_or_employee_id = excluded.school_or_employee_id,
  email = excluded.email,
  role = excluded.role,
  course_or_department = excluded.course_or_department,
  year_level = excluded.year_level,
  contact = excluded.contact,
  avatar = excluded.avatar;

commit;
