-- CAMPUSTA self-registration with a USPF email check.
-- Run in Supabase → SQL Editor AFTER schema.sql, seed-users.sql and auth.sql.
--
-- Only @uspf.edu.ph addresses can register. The flow is:
--   1. campusta_register_start()  → stores a hashed 6-digit code (10 min) and returns it
--   2. the browser emails that code with EmailJS
--   3. campusta_register()        → checks the code, then creates the account + password
--
-- Safe to re-run: it recreates both functions.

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

create table if not exists public.campusta_registration_codes (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  full_name text not null default '',
  code_hash text not null,
  attempts integer not null default 0,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists campusta_registration_codes_email_idx
  on public.campusta_registration_codes (lower(email), created_at desc);

alter table public.campusta_registration_codes enable row level security;
revoke all on public.campusta_registration_codes from public, anon, authenticated;
grant all on public.campusta_registration_codes to service_role;

-- The email rule every registration is checked against. Used by both functions.
create or replace function public.campusta_is_uspf_email(p_email text)
returns boolean
language sql
immutable
as $$
  select lower(btrim(coalesce(p_email, ''))) ~ '^[a-z0-9._%+-]+@uspf\.edu\.ph$';
$$;

grant execute on function public.campusta_is_uspf_email(text) to service_role;

-- Step 1: issue a code for an eligible address.
drop function if exists public.campusta_register_start(text, text);
create function public.campusta_register_start(p_email text, p_name text default '')
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_code text;
  v_expires timestamptz := now() + interval '10 minutes';
begin
  if not public.campusta_is_uspf_email(v_email) then
    raise exception using message = 'CAMPUSTA_INVALID_EMAIL', errcode = 'P0001';
  end if;

  if exists (select 1 from public.campusta_users u where lower(u.email) = v_email) then
    raise exception using message = 'CAMPUSTA_EMAIL_TAKEN', errcode = 'P0001';
  end if;

  -- One request per minute per address keeps the free EmailJS quota from being drained.
  if exists (
    select 1 from public.campusta_registration_codes c
    where lower(c.email) = v_email and c.created_at > now() - interval '60 seconds'
  ) then
    raise exception using message = 'CAMPUSTA_CODE_RATE_LIMITED', errcode = 'P0001';
  end if;

  delete from public.campusta_registration_codes
  where lower(email) = v_email and consumed_at is null;

  v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');

  insert into public.campusta_registration_codes (email, full_name, code_hash, expires_at)
  values (
    v_email,
    btrim(coalesce(p_name, '')),
    extensions.crypt(v_code, extensions.gen_salt('bf')),
    v_expires
  );

  return jsonb_build_object('email', v_email, 'code', v_code, 'expiresAt', v_expires);
end;
$$;

revoke all on function public.campusta_register_start(text, text) from public, anon, authenticated;
grant execute on function public.campusta_register_start(text, text) to anon, authenticated, service_role;

-- Step 3: check the code and create the account.
-- Returns {"ok": true, "user": {...}} on success, or {"ok": false, "error": "..."} when the
-- code is wrong (returned instead of raised so the failed-attempt counter is saved).
drop function if exists public.campusta_register(text, text, text, jsonb);
create function public.campusta_register(
  p_email text,
  p_code text,
  p_password text,
  p_profile jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_profile jsonb := coalesce(p_profile, '{}'::jsonb);
  v_role text := lower(btrim(coalesce(p_profile ->> 'role', 'student')));
  v_row public.campusta_registration_codes;
  v_user public.campusta_users;
  v_id text;
begin
  if not public.campusta_is_uspf_email(v_email) then
    raise exception using message = 'CAMPUSTA_INVALID_EMAIL', errcode = 'P0001';
  end if;

  if length(coalesce(p_password, '')) < 8 then
    raise exception using message = 'CAMPUSTA_WEAK_PASSWORD', errcode = 'P0001';
  end if;

  if v_role not in ('student', 'faculty', 'personnel') then
    v_role := 'student';
  end if;

  if exists (select 1 from public.campusta_users u where lower(u.email) = v_email) then
    raise exception using message = 'CAMPUSTA_EMAIL_TAKEN', errcode = 'P0001';
  end if;

  select c.* into v_row
  from public.campusta_registration_codes c
  where lower(c.email) = v_email and c.consumed_at is null
  order by c.created_at desc
  limit 1;

  if v_row.id is null then
    raise exception using message = 'CAMPUSTA_CODE_MISSING', errcode = 'P0001';
  end if;

  if v_row.expires_at < now() then
    update public.campusta_registration_codes set consumed_at = now() where id = v_row.id;
    raise exception using message = 'CAMPUSTA_CODE_EXPIRED', errcode = 'P0001';
  end if;

  if v_row.attempts >= 5 then
    raise exception using message = 'CAMPUSTA_TOO_MANY_ATTEMPTS', errcode = 'P0001';
  end if;

  if v_row.code_hash <> extensions.crypt(coalesce(p_code, ''), v_row.code_hash) then
    update public.campusta_registration_codes
       set attempts = attempts + 1
     where id = v_row.id;
    return jsonb_build_object(
      'ok', false,
      'error', 'CAMPUSTA_INVALID_CODE',
      'attemptsLeft', greatest(0, 4 - v_row.attempts)
    );
  end if;

  v_id := 'u-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);

  insert into public.campusta_users
    (id, name, school_or_employee_id, email, role, course_or_department, year_level, contact, avatar)
  values (
    v_id,
    coalesce(nullif(btrim(coalesce(v_profile ->> 'name', '')), ''), split_part(v_email, '@', 1)),
    coalesce(
      nullif(btrim(coalesce(v_profile ->> 'schoolId', '')), ''),
      'USPF-' || upper(substr(v_id, 3))
    ),
    v_email,
    v_role,
    btrim(coalesce(v_profile ->> 'courseOrDepartment', '')),
    btrim(coalesce(v_profile ->> 'yearLevel', '')),
    btrim(coalesce(v_profile ->> 'contact', '')),
    ''
  )
  returning * into v_user;

  insert into public.campusta_credentials (user_id, password_hash)
  values (v_id, extensions.crypt(p_password, extensions.gen_salt('bf')))
  on conflict (user_id) do update
    set password_hash = excluded.password_hash,
        updated_at = now();

  update public.campusta_registration_codes set consumed_at = now() where id = v_row.id;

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

revoke all on function public.campusta_register(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.campusta_register(text, text, text, jsonb) to anon, authenticated, service_role;

commit;

notify pgrst, 'reload schema';

-- Verification: expect both functions listed, both executable by anon.
select p.proname as function_name,
       pg_get_function_identity_arguments(p.oid) as arguments,
       has_function_privilege('anon', p.oid, 'execute') as anon_can_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('campusta_register', 'campusta_register_start')
order by p.proname;
