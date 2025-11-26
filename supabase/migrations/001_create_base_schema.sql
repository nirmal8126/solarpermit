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
