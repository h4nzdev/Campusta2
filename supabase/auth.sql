-- CAMPUSTA password sign-in.
-- Run in Supabase → SQL Editor AFTER schema.sql and seed-users.sql.
--
-- Passwords are stored as bcrypt hashes in a table the browser cannot read, and are
-- checked inside campusta_sign_in(). Only that function is callable with the
-- publishable key; a rejected attempt raises CAMPUSTA_INVALID_LOGIN.
--
-- Safe to re-run: it recreates the function, resets the demo passwords below and
-- asks the API (PostgREST) to reload its schema cache so the function is visible.

begin;

-- bcrypt lives in pgcrypto. Without it the transaction below fails and no
-- function is ever created (that is what makes the API say "Could not find the
-- function ... in the schema cache").
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

set local search_path = public, extensions;

create table if not exists public.campusta_credentials (
  user_id text primary key,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.campusta_credentials enable row level security;
revoke all on public.campusta_credentials from public, anon, authenticated;
grant all on public.campusta_credentials to service_role;

-- Replace any earlier definition (an older version with different parameter
-- names would make "create or replace" fail).
drop function if exists public.campusta_sign_in(text, text);

-- Returns the signed-in user (same shape as campusta_load_state users) or raises.
create function public.campusta_sign_in(p_email text, p_password text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_user public.campusta_users;
begin
  select u.* into v_user
  from public.campusta_users u
  join public.campusta_credentials c on c.user_id = u.id
  where lower(u.email) = lower(btrim(coalesce(p_email, '')))
    and c.password_hash = extensions.crypt(coalesce(p_password, ''), c.password_hash);

  if v_user.id is null then
    raise exception using message = 'CAMPUSTA_INVALID_LOGIN', errcode = 'P0001';
  end if;

  return jsonb_build_object(
    'id', v_user.id,
    'name', v_user.name,
    'schoolOrEmployeeId', v_user.school_or_employee_id,
    'email', v_user.email,
    'role', v_user.role,
    'courseOrDepartment', v_user.course_or_department,
    'yearLevel', v_user.year_level,
    'contact', v_user.contact,
    'avatar', v_user.avatar
  );
end;
$$;

revoke all on function public.campusta_sign_in(text, text) from public, anon, authenticated;
grant execute on function public.campusta_sign_in(text, text) to anon, authenticated, service_role;

-- Demo passwords: every fictional account below uses the same password.
-- Change the literal in both places if you want a different one.
insert into public.campusta_credentials (user_id, password_hash)
select u.id, extensions.crypt('Campusta2026!', extensions.gen_salt('bf'))
from public.campusta_users u
where lower(u.email) in (
  'alyssa.cordero@campusta.demo',
  'maria.santos@campusta.demo',
  'daniel.reyes@campusta.demo',
  'joel.marquez@campusta.demo',
  'kyle.navarro@campusta.demo',
  'ana.villamor@campusta.demo',
  'grace.lim@campusta.demo',
  'ramon.delacruz@campusta.demo',
  'berto.sanchez@campusta.demo',
  'niko.aguilar@campusta.demo',
  'lito.bautista@campusta.demo'
)
on conflict (user_id) do update
  set password_hash = excluded.password_hash,
      updated_at = now();

commit;

-- Tell PostgREST to reload its schema cache so the new function is callable.
notify pgrst, 'reload schema';

-- Verification: expect 1 row with 11 credentials.
select
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  (select count(*) from public.campusta_credentials) as credential_rows,
  has_function_privilege('anon', p.oid, 'execute') as anon_can_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'campusta_sign_in';
