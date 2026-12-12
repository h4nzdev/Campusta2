-- CAMPUSTA: why john@uspf.edu.ph cannot sign in, and the fix.
-- Paste this whole file into Supabase → SQL Editor and run it.
--
-- Sign-in only works when BOTH rows exist:
--   1. a row in public.campusta_users with the email
--   2. a row in public.campusta_credentials with a bcrypt hash for that user id
-- A user row alone is not enough. The app then says "Incorrect email or password."
--
-- Safe to re-run.

begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

set local search_path = public, extensions;

-- 1. Diagnose: this shows whether the password row exists and whether the
--    stored email has a hidden space or a capital letter.
select
  u.id,
  '[' || u.email || ']' as email_in_brackets,
  length(u.email) as email_length,
  u.role,
  c.user_id is not null as has_password_row,
  c.updated_at as password_updated_at
from public.campusta_users u
left join public.campusta_credentials c on c.user_id = u.id
where lower(btrim(u.email)) = 'john@uspf.edu.ph';

-- 2. Make the email exact, so the comparison cannot miss it.
update public.campusta_users
   set email = 'john@uspf.edu.ph'
 where lower(btrim(email)) = 'john@uspf.edu.ph'
   and email <> 'john@uspf.edu.ph';

-- 3. Set the password for every row that uses this email.
insert into public.campusta_credentials (user_id, password_hash)
select u.id, extensions.crypt('Joh123!', extensions.gen_salt('bf'))
from public.campusta_users u
where lower(btrim(u.email)) = 'john@uspf.edu.ph'
on conflict (user_id) do update
  set password_hash = excluded.password_hash,
      updated_at = now();

commit;

notify pgrst, 'reload schema';

-- 4. Verify. This must return one row with role "admin" and the right email.
--    If it raises CAMPUSTA_INVALID_LOGIN, the credential row is still missing.
select public.campusta_sign_in('john@uspf.edu.ph', 'Joh123!') as sign_in_result;

-- 5. If step 4 raised CAMPUSTA_INVALID_LOGIN, check that the sign-in function
--    still exists and is callable with the publishable key:
-- select p.proname, has_function_privilege('anon', p.oid, 'execute') as anon_can_execute
-- from pg_proc p join pg_namespace n on n.oid = p.pronamespace
-- where n.nspname = 'public' and p.proname = 'campusta_sign_in';
