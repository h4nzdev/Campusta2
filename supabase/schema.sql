-- CAMPUSTA schema for Supabase. Run once in Supabase → SQL Editor.
-- The browser uses the publishable key and can only call the two functions below.
-- Tables stay locked down; the functions run with definer rights inside one transaction.
begin;

drop table if exists public.campusta_demo_state;

create table if not exists public.campusta_users (
  id text primary key,
  name text not null,
  school_or_employee_id text not null default '',
  email text not null unique,
  role text not null check (role in ('student', 'faculty', 'personnel', 'admin')),
  course_or_department text not null default '',
  year_level text not null default '',
  contact text not null default '',
  avatar text not null default ''
);

create table if not exists public.campusta_locations (
  id text primary key,
  code text not null unique,
  building text not null default '',
  floor text not null default '',
  room text not null default '',
  facility_name text not null default '',
  active boolean not null default true
);

create table if not exists public.campusta_categories (
  id text primary key,
  name text not null unique,
  description text not null default '',
  responsible_department text not null default '',
  active boolean not null default true
);

create table if not exists public.campusta_tickets (
  id text primary key,
  ticket_number text not null unique,
  reporter_id text not null references public.campusta_users(id),
  location_id text not null references public.campusta_locations(id),
  category_id text not null references public.campusta_categories(id),
  title text not null,
  description text not null default '',
  priority text not null,
  status text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  resolved_at timestamptz,
  closed_at timestamptz
);

create table if not exists public.campusta_assignments (
  id text primary key,
  ticket_id text not null references public.campusta_tickets(id) on delete cascade,
  personnel_id text not null references public.campusta_users(id),
  assigned_by text not null references public.campusta_users(id),
  assigned_at timestamptz not null,
  active boolean not null default true
);

create table if not exists public.campusta_updates (
  id text primary key,
  ticket_id text not null references public.campusta_tickets(id) on delete cascade,
  actor_id text not null references public.campusta_users(id),
  previous_status text,
  new_status text not null,
  notes text not null default '',
  created_at timestamptz not null
);

create table if not exists public.campusta_attachments (
  id text primary key,
  ticket_id text not null references public.campusta_tickets(id) on delete cascade,
  update_id text,
  name text not null,
  type text not null default '',
  preview_url text not null default '',
  kind text not null default 'resolution',
  created_at timestamptz not null
);

create table if not exists public.campusta_notifications (
  id text primary key,
  recipient_id text not null references public.campusta_users(id),
  ticket_id text references public.campusta_tickets(id) on delete cascade,
  title text not null,
  message text not null default '',
  read boolean not null default false,
  created_at timestamptz not null
);

-- Single row: settings, ticket counter and the optimistic-locking revision.
create table if not exists public.campusta_settings (
  id smallint primary key check (id = 1),
  notifications_enabled boolean not null default true,
  reduced_motion boolean not null default false,
  ticket_counter integer not null default 0,
  revision bigint not null default 1,
  seeded_at timestamptz not null default now()
);

insert into public.campusta_settings (id) values (1) on conflict (id) do nothing;

-- Returns the whole application state plus the revision it was read at.
create or replace function public.campusta_load_state()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'revision', coalesce(s.revision, 0),
    'state', jsonb_build_object(
      'version', 2,
      'seededAt', coalesce(s.seeded_at, now()),
      'counter', jsonb_build_object('ticket', coalesce(s.ticket_counter, 0)),
      'settings', jsonb_build_object(
        'notificationsEnabled', coalesce(s.notifications_enabled, true),
        'reducedMotion', coalesce(s.reduced_motion, false)
      ),
      'users', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', u.id,
          'name', u.name,
          'schoolOrEmployeeId', u.school_or_employee_id,
          'email', u.email,
          'role', u.role,
          'courseOrDepartment', u.course_or_department,
          'yearLevel', u.year_level,
          'contact', u.contact,
          'avatar', u.avatar
        ) order by u.id)
        from public.campusta_users u
      ), '[]'::jsonb),
      'locations', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', l.id,
          'code', l.code,
          'building', l.building,
          'floor', l.floor,
          'room', l.room,
          'facilityName', l.facility_name,
          'active', l.active
        ) order by l.id)
        from public.campusta_locations l
      ), '[]'::jsonb),
      'categories', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', c.id,
          'name', c.name,
          'description', c.description,
          'responsibleDepartment', c.responsible_department,
          'active', c.active
        ) order by c.id)
        from public.campusta_categories c
      ), '[]'::jsonb),
      'tickets', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', t.id,
          'ticketNumber', t.ticket_number,
          'reporterId', t.reporter_id,
          'locationId', t.location_id,
          'categoryId', t.category_id,
          'title', t.title,
          'description', t.description,
          'priority', t.priority,
          'status', t.status,
          'createdAt', t.created_at,
          'updatedAt', t.updated_at,
          'resolvedAt', t.resolved_at,
          'closedAt', t.closed_at
        ) order by t.created_at, t.id)
        from public.campusta_tickets t
      ), '[]'::jsonb),
      'assignments', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', a.id,
          'ticketId', a.ticket_id,
          'personnelId', a.personnel_id,
          'assignedBy', a.assigned_by,
          'assignedAt', a.assigned_at,
          'active', a.active
        ) order by a.assigned_at, a.id)
        from public.campusta_assignments a
      ), '[]'::jsonb),
      'updates', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', p.id,
          'ticketId', p.ticket_id,
          'actorId', p.actor_id,
          'previousStatus', p.previous_status,
          'newStatus', p.new_status,
          'notes', p.notes,
          'createdAt', p.created_at
        ) order by p.created_at, p.id)
        from public.campusta_updates p
      ), '[]'::jsonb),
      'attachments', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', f.id,
          'ticketId', f.ticket_id,
          'updateId', f.update_id,
          'name', f.name,
          'type', f.type,
          'previewUrl', f.preview_url,
          'kind', f.kind,
          'createdAt', f.created_at
        ) order by f.created_at, f.id)
        from public.campusta_attachments f
      ), '[]'::jsonb),
      'notifications', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', n.id,
          'recipientId', n.recipient_id,
          'ticketId', n.ticket_id,
          'title', n.title,
          'message', n.message,
          'read', n.read,
          'createdAt', n.created_at
        ) order by n.created_at, n.id)
        from public.campusta_notifications n
      ), '[]'::jsonb)
    )
  )
  from (select 1) as anchor
  left join public.campusta_settings s on s.id = 1;
$$;

-- Replaces every table in one transaction. Raises CAMPUSTA_CONFLICT when another
-- reviewer saved after p_expected_revision was read.
create or replace function public.campusta_save_state(p_state jsonb, p_expected_revision bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_revision bigint;
begin
  insert into public.campusta_settings (id) values (1) on conflict (id) do nothing;

  select revision into v_revision from public.campusta_settings where id = 1 for update;
  if v_revision is distinct from p_expected_revision then
    raise exception using message = 'CAMPUSTA_CONFLICT', errcode = 'P0001';
  end if;

  -- "where true" keeps Supabase's safe-update guard from rejecting the write.
  delete from public.campusta_attachments where true;
  delete from public.campusta_updates where true;
  delete from public.campusta_notifications where true;
  delete from public.campusta_assignments where true;
  delete from public.campusta_tickets where true;
  delete from public.campusta_users where true;
  delete from public.campusta_locations where true;
  delete from public.campusta_categories where true;

  insert into public.campusta_users
    (id, name, school_or_employee_id, email, role, course_or_department, year_level, contact, avatar)
  select id, coalesce(name, ''), coalesce("schoolOrEmployeeId", ''), email, role,
         coalesce("courseOrDepartment", ''), coalesce("yearLevel", ''), coalesce(contact, ''),
         coalesce(avatar, '')
  from jsonb_to_recordset(coalesce(p_state -> 'users', '[]'::jsonb))
    as x(id text, name text, "schoolOrEmployeeId" text, email text, role text,
         "courseOrDepartment" text, "yearLevel" text, contact text, avatar text);

  insert into public.campusta_locations
    (id, code, building, floor, room, facility_name, active)
  select id, code, coalesce(building, ''), coalesce(floor, ''), coalesce(room, ''),
         coalesce("facilityName", ''), coalesce(active, true)
  from jsonb_to_recordset(coalesce(p_state -> 'locations', '[]'::jsonb))
    as x(id text, code text, building text, floor text, room text, "facilityName" text, active boolean);

  insert into public.campusta_categories
    (id, name, description, responsible_department, active)
  select id, name, coalesce(description, ''), coalesce("responsibleDepartment", ''), coalesce(active, true)
  from jsonb_to_recordset(coalesce(p_state -> 'categories', '[]'::jsonb))
    as x(id text, name text, description text, "responsibleDepartment" text, active boolean);

  insert into public.campusta_tickets
    (id, ticket_number, reporter_id, location_id, category_id, title, description, priority,
     status, created_at, updated_at, resolved_at, closed_at)
  select id, "ticketNumber", "reporterId", "locationId", "categoryId", title, coalesce(description, ''),
         priority, status, "createdAt", coalesce("updatedAt", "createdAt"), "resolvedAt", "closedAt"
  from jsonb_to_recordset(coalesce(p_state -> 'tickets', '[]'::jsonb))
    as x(id text, "ticketNumber" text, "reporterId" text, "locationId" text, "categoryId" text,
         title text, description text, priority text, status text, "createdAt" timestamptz,
         "updatedAt" timestamptz, "resolvedAt" timestamptz, "closedAt" timestamptz);

  insert into public.campusta_assignments
    (id, ticket_id, personnel_id, assigned_by, assigned_at, active)
  select id, "ticketId", "personnelId", "assignedBy", "assignedAt", coalesce(active, true)
  from jsonb_to_recordset(coalesce(p_state -> 'assignments', '[]'::jsonb))
    as x(id text, "ticketId" text, "personnelId" text, "assignedBy" text, "assignedAt" timestamptz, active boolean);

  insert into public.campusta_updates
    (id, ticket_id, actor_id, previous_status, new_status, notes, created_at)
  select id, "ticketId", "actorId", "previousStatus", "newStatus", coalesce(notes, ''), "createdAt"
  from jsonb_to_recordset(coalesce(p_state -> 'updates', '[]'::jsonb))
    as x(id text, "ticketId" text, "actorId" text, "previousStatus" text, "newStatus" text,
         notes text, "createdAt" timestamptz);

  insert into public.campusta_attachments
    (id, ticket_id, update_id, name, type, preview_url, kind, created_at)
  select id, "ticketId", "updateId", name, coalesce(type, ''), coalesce("previewUrl", ''),
         coalesce(kind, 'resolution'), "createdAt"
  from jsonb_to_recordset(coalesce(p_state -> 'attachments', '[]'::jsonb))
    as x(id text, "ticketId" text, "updateId" text, name text, type text, "previewUrl" text,
         kind text, "createdAt" timestamptz);

  insert into public.campusta_notifications
    (id, recipient_id, ticket_id, title, message, read, created_at)
  select id, "recipientId", "ticketId", title, coalesce(message, ''), coalesce(read, false), "createdAt"
  from jsonb_to_recordset(coalesce(p_state -> 'notifications', '[]'::jsonb))
    as x(id text, "recipientId" text, "ticketId" text, title text, message text, read boolean,
         "createdAt" timestamptz);

  update public.campusta_settings
     set revision = v_revision + 1,
         ticket_counter = coalesce((p_state -> 'counter' ->> 'ticket')::integer, 0),
         notifications_enabled = coalesce((p_state -> 'settings' ->> 'notificationsEnabled')::boolean, true),
         reduced_motion = coalesce((p_state -> 'settings' ->> 'reducedMotion')::boolean, false),
         seeded_at = coalesce((p_state ->> 'seededAt')::timestamptz, seeded_at)
   where id = 1;

  return v_revision + 1;
end;
$$;

alter table public.campusta_users enable row level security;
alter table public.campusta_locations enable row level security;
alter table public.campusta_categories enable row level security;
alter table public.campusta_tickets enable row level security;
alter table public.campusta_assignments enable row level security;
alter table public.campusta_updates enable row level security;
alter table public.campusta_attachments enable row level security;
alter table public.campusta_notifications enable row level security;
alter table public.campusta_settings enable row level security;

revoke all on public.campusta_users, public.campusta_locations, public.campusta_categories,
  public.campusta_tickets, public.campusta_assignments, public.campusta_updates,
  public.campusta_attachments, public.campusta_notifications, public.campusta_settings
  from public, anon, authenticated;

grant all on public.campusta_users, public.campusta_locations, public.campusta_categories,
  public.campusta_tickets, public.campusta_assignments, public.campusta_updates,
  public.campusta_attachments, public.campusta_notifications, public.campusta_settings
  to service_role;

-- The browser signs in with the publishable (anon) key, so both functions are
-- callable by anon. They are the only reachable surface: no table is exposed.
revoke all on function public.campusta_load_state() from public, anon, authenticated;
revoke all on function public.campusta_save_state(jsonb, bigint) from public, anon, authenticated;
grant execute on function public.campusta_load_state() to anon, authenticated, service_role;
grant execute on function public.campusta_save_state(jsonb, bigint) to anon, authenticated, service_role;

commit;
