-- NEXA Forge — Supabase Schema
-- Run this in the Supabase SQL editor

-- ─── Extensions ───────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── Tables ───────────────────────────────────────────────────────────────────

-- Teams
create table if not exists teams (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  description text,
  invite_code text unique default substr(md5(random()::text), 1, 8),
  created_at  timestamptz default now()
);

-- Profiles (extends auth.users)
create table if not exists profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text,
  avatar_url text,
  color      text default '#6c63ff',
  role       text default 'Üye' check (role in ('Lider', 'Üye', 'Gözlemci')),
  team_id    uuid references teams(id) on delete set null,
  status     text default 'online' check (status in ('online', 'busy', 'offline')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Tasks
create table if not exists tasks (
  id           uuid primary key default uuid_generate_v4(),
  team_id      uuid not null references teams(id) on delete cascade,
  title        text not null,
  description  text,
  status       text default 'todo' check (status in ('todo', 'in-progress', 'done')),
  priority     text default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  assigned_to  uuid references profiles(id) on delete set null,
  created_by   uuid references profiles(id) on delete set null,
  due_date     date,
  tags         text[] default '{}',
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- Events (calendar)
create table if not exists events (
  id          uuid primary key default uuid_generate_v4(),
  team_id     uuid not null references teams(id) on delete cascade,
  title       text not null,
  description text,
  type        text default 'meeting' check (type in ('meeting', 'deadline', 'milestone', 'competition')),
  date        date not null,
  created_by  uuid references profiles(id) on delete set null,
  created_at  timestamptz default now()
);

-- Documents
create table if not exists documents (
  id           uuid primary key default uuid_generate_v4(),
  team_id      uuid not null references teams(id) on delete cascade,
  name         text not null,
  type         text not null,
  size_kb      integer,
  url          text,
  folder       text default 'Genel',
  uploaded_by  uuid references profiles(id) on delete set null,
  created_at   timestamptz default now()
);

-- Notifications
create table if not exists notifications (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references profiles(id) on delete cascade,
  team_id    uuid references teams(id) on delete cascade,
  title      text not null,
  body       text,
  type       text default 'info' check (type in ('info', 'warning', 'success', 'danger')),
  read       boolean default false,
  created_at timestamptz default now()
);

-- Activity Log
create table if not exists activity_log (
  id         uuid primary key default uuid_generate_v4(),
  team_id    uuid not null references teams(id) on delete cascade,
  user_id    uuid references profiles(id) on delete set null,
  action     text not null,
  entity     text,
  entity_id  uuid,
  meta       jsonb default '{}',
  created_at timestamptz default now()
);

-- Knowledge Base
create table if not exists knowledge_resources (
  id          uuid primary key default uuid_generate_v4(),
  team_id     uuid references teams(id) on delete cascade,
  title       text not null,
  description text,
  url         text,
  type        text default 'rehber' check (type in ('rehber', 'teknik', 'analiz', 'sablon')),
  level       text default 'baslangic' check (level in ('baslangic', 'orta', 'ileri')),
  category    text,
  tags        text[] default '{}',
  views       integer default 0,
  saves       integer default 0,
  created_by  uuid references profiles(id) on delete set null,
  created_at  timestamptz default now()
);

-- ─── Triggers ─────────────────────────────────────────────────────────────────

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Updated_at auto-update
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on profiles
  for each row execute function set_updated_at();

create trigger tasks_updated_at before update on tasks
  for each row execute function set_updated_at();

-- ─── Row Level Security ────────────────────────────────────────────────────────

alter table profiles           enable row level security;
alter table teams              enable row level security;
alter table tasks              enable row level security;
alter table events             enable row level security;
alter table documents          enable row level security;
alter table notifications      enable row level security;
alter table activity_log       enable row level security;
alter table knowledge_resources enable row level security;

-- Profiles: anyone can read; only self can update
create policy "profiles_select" on profiles for select using (true);
create policy "profiles_update" on profiles for update using (auth.uid() = id);

-- Teams: members can read their team
create policy "teams_select" on teams for select
  using (id in (select team_id from profiles where id = auth.uid()));

create policy "teams_insert" on teams for insert
  with check (true);

-- Tasks: team members only
create policy "tasks_select" on tasks for select
  using (team_id in (select team_id from profiles where id = auth.uid()));

create policy "tasks_insert" on tasks for insert
  with check (team_id in (select team_id from profiles where id = auth.uid()));

create policy "tasks_update" on tasks for update
  using (team_id in (select team_id from profiles where id = auth.uid()));

create policy "tasks_delete" on tasks for delete
  using (created_by = auth.uid());

-- Events: team members only
create policy "events_select" on events for select
  using (team_id in (select team_id from profiles where id = auth.uid()));

create policy "events_insert" on events for insert
  with check (team_id in (select team_id from profiles where id = auth.uid()));

-- Documents: team members only
create policy "documents_select" on documents for select
  using (team_id in (select team_id from profiles where id = auth.uid()));

create policy "documents_insert" on documents for insert
  with check (team_id in (select team_id from profiles where id = auth.uid()));

-- Notifications: own only
create policy "notifications_select" on notifications for select
  using (user_id = auth.uid());

create policy "notifications_update" on notifications for update
  using (user_id = auth.uid());

-- Activity Log: team members only
create policy "activity_log_select" on activity_log for select
  using (team_id in (select team_id from profiles where id = auth.uid()));

create policy "activity_log_insert" on activity_log for insert
  with check (team_id in (select team_id from profiles where id = auth.uid()));

-- Knowledge: team members + global resources (team_id is null)
create policy "knowledge_select" on knowledge_resources for select
  using (
    team_id is null
    or team_id in (select team_id from profiles where id = auth.uid())
  );

create policy "knowledge_insert" on knowledge_resources for insert
  with check (team_id in (select team_id from profiles where id = auth.uid()));
