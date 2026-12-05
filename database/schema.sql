create extension if not exists pgcrypto;

create type project_status as enum (
  'draft','queued','analysing','sourcing','rendering',
  'awaiting_approval','revision_requested','approved','failed'
);
create type asset_status as enum ('upload_pending','uploaded','candidate','selected','rejected','downloaded','failed');
create type approval_decision as enum ('approved','revision_requested');

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  title text not null,
  script text not null,
  target_duration_seconds int not null default 60,
  status project_status not null default 'draft',
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists scenes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  scene_number int not null,
  narration_excerpt text not null,
  visual_goal text not null,
  search_queries jsonb not null default '[]',
  visual_type text not null,
  historical_accuracy_notes text,
  duration_seconds numeric not null,
  transition text not null default 'cut',
  on_screen_text text,
  created_at timestamptz not null default now(),
  unique(project_id, scene_number)
);

create table if not exists assets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  scene_id uuid references scenes(id) on delete set null,
  asset_type text not null,
  provider text not null,
  provider_asset_id text,
  storage_key text,
  source_url text,
  preview_url text,
  filename text,
  mime_type text,
  description text,
  license_note text,
  license_reference text,
  license_checked_at timestamptz,
  status asset_status not null default 'candidate',
  created_at timestamptz not null default now()
);

create table if not exists renders (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  render_type text not null check (render_type in ('review','final')),
  storage_key text not null,
  duration_seconds numeric,
  status text not null default 'queued',
  created_at timestamptz not null default now()
);

create table if not exists approvals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  render_id uuid not null references renders(id) on delete cascade,
  decision approval_decision not null,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists projects_status_idx on projects(status, created_at desc);
create index if not exists scenes_project_idx on scenes(project_id, scene_number);
create index if not exists assets_project_idx on assets(project_id, status);
create index if not exists renders_project_idx on renders(project_id, created_at desc);

-- Enable RLS before production. Add owner-scoped policies after auth is wired.
alter table projects enable row level security;
alter table scenes enable row level security;
alter table assets enable row level security;
alter table renders enable row level security;
alter table approvals enable row level security;

-- Server service-role access bypasses RLS. Do not expose service role keys.
