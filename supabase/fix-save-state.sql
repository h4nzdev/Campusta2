-- One-time patch: replaces only public.campusta_save_state.
-- Paste this whole file into Supabase -> SQL Editor and run it.
-- supabase/schema.sql remains the source of truth for a fresh install.
-- The bare DELETE statements that Supabase safe-update rejected now carry WHERE true.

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

notify pgrst, 'reload schema';
