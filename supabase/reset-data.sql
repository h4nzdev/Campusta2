-- CAMPUSTA full reset: empties every data table and adds one admin account.
-- Run in Supabase → SQL Editor. This deletes data. Back up first if you need it.
--
-- Result after running:
--   users        : 1 admin (john@uspf.edu.ph, password Joh123!)
--   credentials  : 1 row (bcrypt hash of that password)
--   locations    : 0
--   categories   : 0
--   tickets      : 0  (with assignments, updates, attachments, notifications)
--
-- Notes:
--   * auth.sql re-creates a credential for alyssa.cordero@campusta.demo. She has no
--     user row after this reset, so she cannot sign in. Do not re-run auth.sql.
--   * The password "Joh123!" is 7 characters. Sign-in accepts it, but registration
--     and personnel resets require at least 8. Change it later if you want.

begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

set local search_path = public, extensions;

-- 1. Delete all rows. Children first. "where true" keeps Supabase's
--    safe-update guard from rejecting the statements.
delete from public.campusta_attachments where true;
delete from public.campusta_updates where true;
delete from public.campusta_notifications where true;
delete from public.campusta_assignments where true;
delete from public.campusta_tickets where true;
delete from public.campusta_credentials where true;
delete from public.campusta_users where true;
delete from public.campusta_locations where true;
delete from public.campusta_categories where true;

-- The code table only exists after registration.sql has been run.
do $$
begin
  if to_regclass('public.campusta_registration_codes') is not null then
    delete from public.campusta_registration_codes where true;
  end if;
end $$;

-- 2. Reset the single settings row: ticket counter to 0, revision bumped so
--    any open browser reloads instead of overwriting this reset.
insert into public.campusta_settings (id) values (1) on conflict (id) do nothing;

update public.campusta_settings
   set ticket_counter = 0,
       notifications_enabled = true,
       reduced_motion = false,
       seeded_at = now(),
       revision = revision + 1
 where id = 1;

-- 3. The only account.
insert into public.campusta_users
  (id, name, school_or_employee_id, email, role, course_or_department, year_level, contact, avatar)
values
  ('u-admin', 'John', 'EMP-1001', 'john@uspf.edu.ph', 'admin', 'Administration', '—', '', 'J')
on conflict (id) do update set
  name = excluded.name,
  school_or_employee_id = excluded.school_or_employee_id,
  email = excluded.email,
  role = excluded.role,
  course_or_department = excluded.course_or_department,
  year_level = excluded.year_level,
  contact = excluded.contact,
  avatar = excluded.avatar;

insert into public.campusta_credentials (user_id, password_hash)
values ('u-admin', extensions.crypt('Joh123!', extensions.gen_salt('bf')))
on conflict (user_id) do update
  set password_hash = excluded.password_hash,
      updated_at = now();

commit;

-- Reload the API schema cache.
notify pgrst, 'reload schema';

-- Verification: expect users = 1, credentials = 1, and 0 for every other table.
select
  (select count(*) from public.campusta_users) as users,
  (select count(*) from public.campusta_credentials) as credentials,
  (select count(*) from public.campusta_locations) as locations,
  (select count(*) from public.campusta_categories) as categories,
  (select count(*) from public.campusta_tickets) as tickets,
  (select count(*) from public.campusta_assignments) as assignments,
  (select count(*) from public.campusta_updates) as updates,
  (select count(*) from public.campusta_attachments) as attachments,
  (select count(*) from public.campusta_notifications) as notifications,
  (select ticket_counter from public.campusta_settings where id = 1) as ticket_counter;

-- Verification: the sign-in function must return the admin row.
-- select public.campusta_sign_in('john@uspf.edu.ph', 'Joh123!');
