-- ─── Officers ────────────────────────────────────────────────────────────────

create table if not exists officers (
  id              uuid primary key default gen_random_uuid(),
  clerk_user_id   text unique,
  name            text not null,
  phone           text,
  email           text,
  department      text not null,
  created_at      timestamptz not null default now()
);

-- ─── Volunteers ──────────────────────────────────────────────────────────────

create table if not exists volunteers (
  id              uuid primary key default gen_random_uuid(),
  clerk_user_id   text unique,
  name            text not null,
  phone           text,
  email           text,
  ward            text not null,
  created_at      timestamptz not null default now()
);

-- ─── Complaints ─────────────────────────────────────────────────────────────

create table if not exists complaints (
  id              uuid primary key default gen_random_uuid(),
  ticket_id       text unique not null,
  title           text not null,
  description     text not null,
  department      text not null,  -- health | eb | pwd | metro | corporation
  category        text not null,
  ward            text not null,
  priority        text not null default 'medium', -- urgent | high | medium | low
  status          text not null default 'submitted',
  language        text not null default 'en',
  submitter_name  text not null,
  submitter_phone text not null,
  location_text   text,
  gps_lat         double precision,
  gps_lng         double precision,
  submitted_by_volunteer boolean default false,
  assigned_officer_id    uuid references officers(id) on delete set null,
  sla_deadline    timestamptz not null,
  escalated_at    timestamptz,
  resolved_at     timestamptz,
  created_at      timestamptz not null default now()
);

-- ─── Status History ──────────────────────────────────────────────────────────

create table if not exists status_history (
  id              uuid primary key default gen_random_uuid(),
  complaint_id    text not null references complaints(ticket_id) on delete cascade,
  from_status     text,
  to_status       text not null,
  changed_by_id   text,           -- clerk_user_id (null for system/auto changes)
  changed_by_role text not null,
  note            text,
  changed_at      timestamptz not null default now()
);

-- ─── Complaint Media ─────────────────────────────────────────────────────────

create table if not exists complaint_media (
  id              uuid primary key default gen_random_uuid(),
  complaint_id    text not null references complaints(ticket_id) on delete cascade,
  type            text not null,  -- photo | video | voice | proof
  storage_path    text not null,
  uploaded_by_role text not null,
  uploaded_at     timestamptz not null default now()
);

-- ─── Broadcasts ──────────────────────────────────────────────────────────────

create table if not exists broadcasts (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  body            text not null,
  category        text not null,
  sent_by         text not null,  -- clerk_user_id of mla_admin
  sent_at         timestamptz not null default now(),
  channel         text not null default 'push'
);

-- ─── Notifications ───────────────────────────────────────────────────────────

create table if not exists notifications (
  id              uuid primary key default gen_random_uuid(),
  recipient_id    text not null,  -- clerk_user_id
  recipient_role  text not null,
  message         text not null,
  read            boolean not null default false,
  created_at      timestamptz not null default now()
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

create index if not exists idx_complaints_status     on complaints(status);
create index if not exists idx_complaints_ward       on complaints(ward);
create index if not exists idx_complaints_department on complaints(department);
create index if not exists idx_complaints_created_at on complaints(created_at desc);
create index if not exists idx_status_history_complaint on status_history(complaint_id);
create index if not exists idx_notifications_recipient on notifications(recipient_id);

-- ─── Auto status_history on complaint insert ─────────────────────────────────

create or replace function record_initial_status()
returns trigger as $$
begin
  insert into status_history (complaint_id, from_status, to_status, changed_by_role)
  values (NEW.ticket_id, null, 'submitted', 'system');
  return NEW;
end;
$$ language plpgsql;

create trigger on_complaint_created
  after insert on complaints
  for each row execute function record_initial_status();
