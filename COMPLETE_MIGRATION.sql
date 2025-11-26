-- SolarPermit Database - Complete Migration Script
-- Run this entire script in Supabase SQL Editor

-- ============================================================================
-- PART 1: Create Base Schema
-- ============================================================================

-- Create companies table
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create profiles table
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  avatar_url text,
  company_id uuid references companies(id),
  role text default 'member',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create projects table
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  description text,
  address text,
  status text default 'draft',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create project_tasks table
create table if not exists project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  description text,
  status text default 'todo',
  assigned_to uuid references profiles(id),
  due_date date,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create project_activity table
create table if not exists project_activity (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  type text,
  message text,
  created_by uuid references profiles(id),
  created_at timestamp with time zone default now()
);

-- Create project_documents table
create table if not exists project_documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  name text not null,
  file_path text,
  file_type text,
  file_size bigint,
  uploaded_by uuid references profiles(id),
  created_at timestamp with time zone default now()
);

-- Create notes table
create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text,
  content text,
  created_by uuid references profiles(id),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create ahj_cache table
create table if not exists ahj_cache (
  id uuid primary key default gen_random_uuid(),
  location_data jsonb,
  ahj_data jsonb,
  cached_at timestamp with time zone default now()
);

-- Create billing table
create table if not exists billing (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  stripe_customer_id text,
  plan text default 'free',
  status text default 'active',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create indexes for better query performance
create index if not exists idx_profiles_company_id on profiles(company_id);
create index if not exists idx_projects_company_id on projects(company_id);
create index if not exists idx_project_tasks_project_id on project_tasks(project_id);
create index if not exists idx_project_activity_project_id on project_activity(project_id);
create index if not exists idx_project_documents_project_id on project_documents(project_id);
create index if not exists idx_notes_project_id on notes(project_id);
create index if not exists idx_billing_company_id on billing(company_id);

-- ============================================================================
-- PART 2: Enable Row Level Security
-- ============================================================================

alter table companies enable row level security;
alter table profiles enable row level security;
alter table projects enable row level security;
alter table project_tasks enable row level security;
alter table project_activity enable row level security;
alter table project_documents enable row level security;
alter table ahj_cache enable row level security;
alter table billing enable row level security;

-- ============================================================================
-- PART 3: Create RLS Policies
-- ============================================================================

-- Company isolation - users can only see their own company
create policy "company_isolation" on companies
  for all
  using (id in (select company_id from profiles where id = auth.uid()));

-- Profile isolation - users can only see their own profile
create policy "profiles_isolation" on profiles
  for select
  using (id = auth.uid() or company_id in (select company_id from profiles where id = auth.uid()));

-- Projects - users can see projects from their company
create policy "projects_company" on projects
  for all
  using (company_id in (select company_id from profiles where id = auth.uid()));

-- Tasks - users can access tasks in their company's projects
create policy "tasks_company" on project_tasks
  for all
  using (
    project_id in (
      select id from projects 
      where company_id in (select company_id from profiles where id = auth.uid())
    )
  );

-- Activity - users can see activity from their company's projects
create policy "activity_company" on project_activity
  for select
  using (
    project_id in (
      select id from projects 
      where company_id in (select company_id from profiles where id = auth.uid())
    )
  );

-- Documents - users can access documents in their company's projects
create policy "documents_company" on project_documents
  for all
  using (
    project_id in (
      select id from projects 
      where company_id in (select company_id from profiles where id = auth.uid())
    )
  );

-- Notes - users can access notes in their company's projects
create policy "notes_company" on notes
  for all
  using (
    project_id in (
      select id from projects 
      where company_id in (select company_id from profiles where id = auth.uid())
    )
  );

-- Billing - users can see billing for their company
create policy "billing_company" on billing
  for select
  using (company_id in (select company_id from profiles where id = auth.uid()));

-- AHJ Cache - publicly readable
create policy "ahj_public" on ahj_cache
  for select
  using (true);

-- ============================================================================
-- PART 4: Create Activity Trigger
-- ============================================================================

create or replace function log_project_activity()
returns trigger as $$
begin
  insert into project_activity(id, project_id, type, message)
  values (gen_random_uuid(), NEW.project_id, TG_OP, 'Project updated');
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists trg_log_project_activity on projects;

create trigger trg_log_project_activity
after update on projects
for each row execute procedure log_project_activity();

-- ============================================================================
-- PART 5: Create RPC Helpers
-- ============================================================================

create or replace function get_company_projects(cid uuid)
returns setof projects as $$
  select * from projects where company_id = cid;
$$ language sql stable;

-- Additional helper functions
create or replace function get_user_company()
returns uuid as $$
  select company_id from profiles where id = auth.uid();
$$ language sql stable;

create or replace function get_company_stats(cid uuid)
returns table (
  project_count bigint,
  task_count bigint,
  document_count bigint,
  team_size bigint
) as $$
  select
    count(distinct p.id) as project_count,
    count(distinct pt.id) as task_count,
    count(distinct pd.id) as document_count,
    count(distinct pr.id) as team_size
  from projects p
  left join project_tasks pt on p.id = pt.project_id
  left join project_documents pd on p.id = pd.project_id
  left join profiles pr on p.company_id = pr.company_id
  where p.company_id = cid;
$$ language sql stable;

-- ============================================================================
-- Migration Complete!
-- ============================================================================
-- Your SolarPermit database is now configured with:
-- ✅ All required tables
-- ✅ Row Level Security policies
-- ✅ Activity logging triggers
-- ✅ Helper functions for common queries
-- ============================================================================
