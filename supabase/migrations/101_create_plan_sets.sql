-- Migration: Create plan_sets table to store automated plan set data

create table if not exists plan_sets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  created_by uuid references profiles(id) on delete set null,
  name text,
  data jsonb,
  status text default 'draft',
  pdf_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_plan_sets_project_id on plan_sets(project_id);

-- Enable RLS
alter table plan_sets enable row level security;

-- Basic RLS: project members (same company) can select/insert
create policy "plan_sets_select" on plan_sets
  for select using (
    exists (
      select 1 from projects p where p.id = project_id and p.company_id in (
        select company_id from profiles where id = auth.uid()
      )
    )
  );

create policy "plan_sets_insert" on plan_sets
  for insert with check (
    project_id in (
      select id from projects where company_id in (
        select company_id from profiles where id = auth.uid()
      )
    )
  );

-- Superadmin bypass handled by service role queries in server code
