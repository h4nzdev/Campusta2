-- CAMPUSTA maintenance (personnel) accounts created by an administrator.
-- Run in Supabase → SQL Editor AFTER schema.sql, seed-users.sql and auth.sql.
--
-- The browser never writes public.campusta_credentials directly (RLS is revoked), so this
-- function creates the user row and its bcrypt password hash in one transaction. It refuses
-- to run unless p_admin_id is an existing user whose role is 'admin'.
--
-- Safe to re-run: it recreates the function.

begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

set local search_path = public, extensions;

-- Same table auth.sql creates; repeated here so this file works on its own.
create table if not exists public.campusta_credentials (
  user_id text primary key,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.campusta_credentials enable row level security;
revoke all on public.campusta_credentials from public, anon, authenticated;
grant all on public.campusta_credentials to service_role;

drop function if exists public.campusta_admin_create_personnel(text, text, text, text, text, text);

create function public.campusta_admin_create_personnel(
  p_admin_id text,
  p_name text,
  p_email text,
  p_password text,
  p_department text,
  p_contact text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin public.campusta_users;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_name text := btrim(coalesce(p_name, ''));
  v_id text;
  v_user public.campusta_users;
begin
  -- Only an administrator may create a maintenance account.
  select u.* into v_admin
  from public.campusta_users u
  where u.id = p_admin_id;

  if v_admin.id is null or v_admin.role <> 'admin' then
    raise exception using message = 'CAMPUSTA_NOT_ADMIN', errcode = 'P0001';
  end if;

  if v_name = '' then
    raise exception using message = 'CAMPUSTA_NAME_REQUIRED', errcode = 'P0001';
  end if;

  if v_email !~ '^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$' then
    raise exception using message = 'CAMPUSTA_INVALID_EMAIL', errcode = 'P0001';
  end if;

  if length(coalesce(p_password, '')) < 8 then
    raise exception using message = 'CAMPUSTA_WEAK_PASSWORD', errcode = 'P0001';
  end if;

  if exists (select 1 from public.campusta_users u where lower(u.email) = v_email) then
    raise exception using message = 'CAMPUSTA_EMAIL_TAKEN', errcode = 'P0001';
  end if;

  v_id := 'u-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);

  insert into public.campusta_users
    (id, name, school_or_employee_id, email, role, course_or_department, year_level, contact, avatar)
  values (
    v_id,
    v_name,
    'EMP-' || upper(substr(v_id, 3)),
    v_email,
    'personnel',
    btrim(coalesce(p_department, '')),
    '—',
    btrim(coalesce(p_contact, '')),
    upper(
      substr(split_part(v_name, ' ', 1), 1, 1) ||
      coalesce(substr(split_part(v_name, ' ', 2), 1, 1), '')
    )
  )
  returning * into v_user;

  insert into public.campusta_credentials (user_id, password_hash)
  values (v_id, extensions.crypt(p_password, extensions.gen_salt('bf')))
  on conflict (user_id) do update
    set password_hash = excluded.password_hash,
        updated_at = now();

  return jsonb_build_object(
    'ok', true,
    'user', jsonb_build_object(
      'id', v_user.id,
      'name', v_user.name,
      'schoolOrEmployeeId', v_user.school_or_employee_id,
      'email', v_user.email,
      'role', v_user.role,
      'courseOrDepartment', v_user.course_or_department,
      'yearLevel', v_user.year_level,
      'contact', v_user.contact,
      'avatar', v_user.avatar
    )
  );
end;
$$;

revoke all on function public.campusta_admin_create_personnel(text, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.campusta_admin_create_personnel(text, text, text, text, text, text)
  to anon, authenticated, service_role;

-- Reset the password on an existing account (personnel only), still administrator-gated.
drop function if exists public.campusta_admin_reset_password(text, text, text);

create function public.campusta_admin_reset_password(
  p_admin_id text,
  p_user_id text,
  p_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_admin public.campusta_users;
  v_user public.campusta_users;
begin
  select u.* into v_admin from public.campusta_users u where u.id = p_admin_id;
  if v_admin.id is null or v_admin.role <> 'admin' then
    raise exception using message = 'CAMPUSTA_NOT_ADMIN', errcode = 'P0001';
  end if;

  select u.* into v_user from public.campusta_users u where u.id = p_user_id;
  if v_user.id is null then
    raise exception using message = 'CAMPUSTA_USER_NOT_FOUND', errcode = 'P0001';
  end if;
  if v_user.role <> 'personnel' then
    raise exception using message = 'CAMPUSTA_NOT_PERSONNEL', errcode = 'P0001';
  end if;

  if length(coalesce(p_password, '')) < 8 then
    raise exception using message = 'CAMPUSTA_WEAK_PASSWORD', errcode = 'P0001';
  end if;

  insert into public.campusta_credentials (user_id, password_hash)
  values (v_user.id, extensions.crypt(p_password, extensions.gen_salt('bf')))
  on conflict (user_id) do update
    set password_hash = excluded.password_hash,
        updated_at = now();

  return jsonb_build_object('ok', true, 'userId', v_user.id);
end;
$$;

revoke all on function public.campusta_admin_reset_password(text, text, text)
  from public, anon, authenticated;
grant execute on function public.campusta_admin_reset_password(text, text, text)
  to anon, authenticated, service_role;

commit;

notify pgrst, 'reload schema';

-- Verification: expect both functions, both executable by anon.
select p.proname as function_name,
       pg_get_function_identity_arguments(p.oid) as arguments,
       has_function_privilege('anon', p.oid, 'execute') as anon_can_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('campusta_admin_create_personnel', 'campusta_admin_reset_password')
order by p.proname;
