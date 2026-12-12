-- Performance & timeout patch for CAMPUSTA.
-- Paste into Supabase -> SQL Editor and run once.
--
-- Fixes two causes of 12s cancellations and Postgres internal/timeout errors:
--   1. Supabase's default anon role statement_timeout (often 3s-8s) can cancel
--      campusta_load_state / campusta_save_state when attachments are present.
--      Both functions now run with statement_timeout = '30s'.
--   2. campusta_save_state previously deleted and re-inserted all rows in
--      campusta_attachments (re-writing multi-MB base64 data) on every save.
--      It now preserves existing attachment rows and only inserts new ones.

begin;

create or replace function public.campusta_load_state()
returns jsonb
language sql
stable
security definer
set search_path = public
set statement_timeout = '30s'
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

create or replace function public.campusta_save_state(p_state jsonb, p_expected_revision bigint)
returns bigint
language plpgsql
security definer
set search_path = public
set statement_timeout = '30s'
as $$
declare
  v_revision bigint;
begin
  insert into public.campusta_settings (id) values (1) on conflict (id) do nothing;

  select revision into v_revision from public.campusta_settings where id = 1 for update;
  if v_revision is distinct from p_expected_revision then
    raise exception using message = 'CAMPUSTA_CONFLICT', errcode = 'P0001';
  end if;

  -- Delete removed child rows first (keep unchanged tickets/attachments intact to avoid TOAST rewrites).
  delete from public.campusta_attachments f
   where not exists (
     select 1 from jsonb_to_recordset(coalesce(p_state -> 'attachments', '[]'::jsonb)) as x(id text)
     where x.id = f.id
   );

  delete from public.campusta_updates where true;
  delete from public.campusta_notifications where true;
  delete from public.campusta_assignments where true;

  delete from public.campusta_tickets t
   where not exists (
     select 1 from jsonb_to_recordset(coalesce(p_state -> 'tickets', '[]'::jsonb)) as x(id text)
     where x.id = t.id
   );

  delete from public.campusta_users u
   where not exists (
     select 1 from jsonb_to_recordset(coalesce(p_state -> 'users', '[]'::jsonb)) as x(id text)
     where x.id = u.id
   );

  delete from public.campusta_locations l
   where not exists (
     select 1 from jsonb_to_recordset(coalesce(p_state -> 'locations', '[]'::jsonb)) as x(id text)
     where x.id = l.id
   );

  delete from public.campusta_categories c
   where not exists (
     select 1 from jsonb_to_recordset(coalesce(p_state -> 'categories', '[]'::jsonb)) as x(id text)
     where x.id = c.id
   );

  insert into public.campusta_users
    (id, name, school_or_employee_id, email, role, course_or_department, year_level, contact, avatar)
  select id, coalesce(name, ''), coalesce("schoolOrEmployeeId", ''), email, role,
         coalesce("courseOrDepartment", ''), coalesce("yearLevel", ''), coalesce(contact, ''),
         coalesce(avatar, '')
  from jsonb_to_recordset(coalesce(p_state -> 'users', '[]'::jsonb))
    as x(id text, name text, "schoolOrEmployeeId" text, email text, role text,
         "courseOrDepartment" text, "yearLevel" text, contact text, avatar text)
  on conflict (id) do update set
    name = excluded.name,
    school_or_employee_id = excluded.school_or_employee_id,
    email = excluded.email,
    role = excluded.role,
    course_or_department = excluded.course_or_department,
    year_level = excluded.year_level,
    contact = excluded.contact,
    avatar = excluded.avatar;

  insert into public.campusta_locations
    (id, code, building, floor, room, facility_name, active)
  select id, code, coalesce(building, ''), coalesce(floor, ''), coalesce(room, ''),
         coalesce("facilityName", ''), coalesce(active, true)
  from jsonb_to_recordset(coalesce(p_state -> 'locations', '[]'::jsonb))
    as x(id text, code text, building text, floor text, room text, "facilityName" text, active boolean)
  on conflict (id) do update set
    code = excluded.code,
    building = excluded.building,
    floor = excluded.floor,
    room = excluded.room,
    facility_name = excluded.facility_name,
    active = excluded.active;

  insert into public.campusta_categories
    (id, name, description, responsible_department, active)
  select id, name, coalesce(description, ''), coalesce("responsibleDepartment", ''), coalesce(active, true)
  from jsonb_to_recordset(coalesce(p_state -> 'categories', '[]'::jsonb))
    as x(id text, name text, description text, "responsibleDepartment" text, active boolean)
  on conflict (id) do update set
    name = excluded.name,
    description = excluded.description,
    responsible_department = excluded.responsible_department,
    active = excluded.active;

  insert into public.campusta_tickets
    (id, ticket_number, reporter_id, location_id, category_id, title, description, priority,
     status, created_at, updated_at, resolved_at, closed_at)
  select id, "ticketNumber", "reporterId", "locationId", "categoryId", title, coalesce(description, ''),
         priority, status, "createdAt", coalesce("updatedAt", "createdAt"), "resolvedAt", "closedAt"
  from jsonb_to_recordset(coalesce(p_state -> 'tickets', '[]'::jsonb))
    as x(id text, "ticketNumber" text, "reporterId" text, "locationId" text, "categoryId" text,
         title text, description text, priority text, status text, "createdAt" timestamptz,
         "updatedAt" timestamptz, "resolvedAt" timestamptz, "closedAt" timestamptz)
  on conflict (id) do update set
    ticket_number = excluded.ticket_number,
    reporter_id = excluded.reporter_id,
    location_id = excluded.location_id,
    category_id = excluded.category_id,
    title = excluded.title,
    description = excluded.description,
    priority = excluded.priority,
    status = excluded.status,
    created_at = excluded.created_at,
    updated_at = excluded.updated_at,
    resolved_at = excluded.resolved_at,
    closed_at = excluded.closed_at;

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
         kind text, "createdAt" timestamptz)
  on conflict (id) do nothing;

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

commit;

notify pgrst, 'reload schema';
