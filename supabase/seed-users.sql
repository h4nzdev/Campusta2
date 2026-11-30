-- CAMPUSTA demo accounts. Run in Supabase → SQL Editor (after schema.sql).
-- All records are fictional sample data for the university project prototype.
-- Safe to re-run: existing rows with the same id are updated in place.

begin;

insert into public.campusta_users
  (id, name, school_or_employee_id, email, role, course_or_department, year_level, contact, avatar)
values
  ('u-admin', 'Alyssa Cordero', 'EMP-1001', 'alyssa.cordero@campusta.demo', 'admin', 'CCS Administration', '—', '0917 000 0001', 'AC'),
  ('u-student', 'Maria Santos', '2023-00412', 'maria.santos@campusta.demo', 'student', 'BS Information Technology', '3rd Year', '0917 000 0002', 'MS'),
  ('u-faculty', 'Daniel Reyes', 'EMP-1042', 'daniel.reyes@campusta.demo', 'faculty', 'College of Computer Studies', '—', '0917 000 0003', 'DR'),
  ('u-personnel', 'Joel Marquez', 'EMP-2071', 'joel.marquez@campusta.demo', 'personnel', 'Physical Facilities', '—', '0917 000 0004', 'JM'),
  ('u-student-2', 'Kyle Navarro', '2022-01188', 'kyle.navarro@campusta.demo', 'student', 'BS Information Systems', '4th Year', '0917 000 0005', 'KN'),
  ('u-student-3', 'Ana Villamor', '2024-00207', 'ana.villamor@campusta.demo', 'student', 'BS Computer Science', '2nd Year', '0917 000 0006', 'AV'),
  ('u-faculty-2', 'Grace Lim', 'EMP-1105', 'grace.lim@campusta.demo', 'faculty', 'College of Computer Studies', '—', '0917 000 0007', 'GL'),
  ('u-p2', 'Ramon dela Cruz', 'EMP-2088', 'ramon.delacruz@campusta.demo', 'personnel', 'IT Services', '—', '0917 000 0008', 'RC'),
  ('u-p3', 'Berto Sanchez', 'EMP-2092', 'berto.sanchez@campusta.demo', 'personnel', 'Electrical & Safety', '—', '0917 000 0009', 'BS'),
  ('u-p4', 'Niko Aguilar', 'EMP-2103', 'niko.aguilar@campusta.demo', 'personnel', 'Property & Equipment', '—', '0917 000 0010', 'NA'),
  ('u-p5', 'Lito Bautista', 'EMP-2110', 'lito.bautista@campusta.demo', 'personnel', 'Housekeeping', '—', '0917 000 0011', 'LB')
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
