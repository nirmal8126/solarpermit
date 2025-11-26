-- SolarPermit Database Enhancement Migration
-- Add extended project fields, notifications, orders, and superadmin support

-- ============================================================================
-- PART 1: Enhance Existing Tables
-- ============================================================================

-- Alter companies table to add logo and details
alter table companies add column if not exists logo_url text;
alter table companies add column if not exists contact_email text;
alter table companies add column if not exists contact_phone text;
alter table companies add column if not exists address text;
alter table companies add column if not exists city text;
alter table companies add column if not exists state text;
alter table companies add column if not exists zip_code text;

-- Alter profiles table to add superadmin role and profile details
alter table profiles add column if not exists role text default 'member';
alter table profiles add column if not exists avatar_url text;
alter table profiles add column if not exists phone text;

-- Alter projects table to extend with customer and project details
alter table projects add column if not exists customer_name text;
alter table projects add column if not exists customer_email text;
alter table projects add column if not exists customer_phone text;
alter table projects add column if not exists address_street text;
alter table projects add column if not exists address_city text;
alter table projects add column if not exists address_state text;
alter table projects add column if not exists address_zip text;
alter table projects add column if not exists system_size_kw numeric(10, 2);
alter table projects add column if not exists notes text;
alter table projects add column if not exists status text default 'draft';

-- Create enum for project statuses if it doesn't exist
create type project_status as enum ('draft', 'design', 'review', 'approved', 'submitted', 'completed');

-- Add status constraint to projects
alter table projects add constraint project_status_check check (status in ('draft', 'design', 'review', 'approved', 'submitted', 'completed'));

-- ============================================================================
-- PART 2: Create New Tables
-- ============================================================================

-- Notifications table
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  title text not null,
  message text,
  type text not null,
  read boolean default false,
  related_url text,
  created_at timestamp with time zone default now()
);

-- Orders table
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  order_type text not null,
  amount numeric(10, 2),
  status text default 'pending',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Platform subscriptions table
create table if not exists platform_subscriptions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null unique references companies(id) on delete cascade,
  plan text default 'free',
  status text default 'active',
  period_start date,
  period_end date,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enhanced AHJ cache with more details
create table if not exists ahj_details (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  jurisdiction_name text,
  jurisdiction_code text,
  permit_requirements jsonb,
  fees jsonb,
  contact_info jsonb,
  processing_times jsonb,
  special_requirements text,
  data_source text,
  cached_at timestamp with time zone default now()
);

-- Utility company details table
create table if not exists utility_details (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  utility_name text,
  utility_code text,
  interconnection_requirements jsonb,
  rate_schedules jsonb,
  net_metering_policy jsonb,
  application_process text,
  typical_timeline text,
  contact_info jsonb,
  data_source text,
  cached_at timestamp with time zone default now()
);

-- Team invitations table
create table if not exists team_invitations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  invited_email text not null,
  invited_by uuid references profiles(id),
  role text default 'member',
  status text default 'pending',
  token text unique,
  expires_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- Project activity log (enhanced)
alter table project_activity add column if not exists details jsonb;

-- ============================================================================
-- PART 3: Create Indexes for Performance
-- ============================================================================

create index if not exists idx_notifications_user_id on notifications(user_id);
create index if not exists idx_notifications_read on notifications(read);
create index if not exists idx_orders_company_id on orders(company_id);
create index if not exists idx_orders_project_id on orders(project_id);
create index if not exists idx_platform_subscriptions_company_id on platform_subscriptions(company_id);
create index if not exists idx_ahj_details_project_id on ahj_details(project_id);
create index if not exists idx_utility_details_project_id on utility_details(project_id);
create index if not exists idx_team_invitations_company_id on team_invitations(company_id);
create index if not exists idx_team_invitations_email on team_invitations(invited_email);
create index if not exists idx_projects_status on projects(status);
create index if not exists idx_projects_customer_email on projects(customer_email);

-- ============================================================================
-- PART 4: Enable RLS on New Tables
-- ============================================================================

alter table notifications enable row level security;
alter table orders enable row level security;
alter table platform_subscriptions enable row level security;
alter table ahj_details enable row level security;
alter table utility_details enable row level security;
alter table team_invitations enable row level security;

-- ============================================================================
-- PART 5: Create RLS Policies for New Tables
-- ============================================================================

-- Notifications: Users see their own notifications
create policy "notifications_user_access" on notifications
  for select using (user_id = auth.uid());

create policy "notifications_insert" on notifications
  for insert with check (user_id = auth.uid());

-- Orders: Users see orders for their company
create policy "orders_company_access" on orders
  for select using (company_id in (select company_id from profiles where id = auth.uid()));

-- Platform subscriptions: Users see their company's subscription
create policy "subscriptions_company_access" on platform_subscriptions
  for select using (company_id in (select company_id from profiles where id = auth.uid()));

-- AHJ details: Users see details for their company's projects
create policy "ahj_details_project_access" on ahj_details
  for select using (
    project_id in (
      select id from projects where company_id in (
        select company_id from profiles where id = auth.uid()
      )
    )
  );

-- Utility details: Users see details for their company's projects
create policy "utility_details_project_access" on utility_details
  for select using (
    project_id in (
      select id from projects where company_id in (
        select company_id from profiles where id = auth.uid()
      )
    )
  );

-- Team invitations: Users see invitations for their company
create policy "invitations_company_access" on team_invitations
  for select using (company_id in (select company_id from profiles where id = auth.uid()));

-- ============================================================================
-- PART 6: Create Superadmin-Specific Policies
-- ============================================================================

-- Superadmin can bypass RLS on all tables
-- This is handled at the application level by checking role
-- In the code, we'll need to fetch with admin client

-- ============================================================================
-- PART 7: Create Helper Functions
-- ============================================================================

-- Get user role
create or replace function get_user_role()
returns text as $$
  select role from profiles where id = auth.uid();
$$ language sql stable;

-- Check if user is superadmin
create or replace function is_superadmin()
returns boolean as $$
  select role = 'superadmin' from profiles where id = auth.uid();
$$ language sql stable;

-- Get company by user
create or replace function get_user_company_id()
returns uuid as $$
  select company_id from profiles where id = auth.uid();
$$ language sql stable;

-- Count users in company
create or replace function get_company_user_count(cid uuid)
returns bigint as $$
  select count(*) from profiles where company_id = cid;
$$ language sql stable;

-- Count projects in company
create or replace function get_company_project_count(cid uuid)
returns bigint as $$
  select count(*) from projects where company_id = cid;
$$ language sql stable;

-- Get platform stats
create or replace function get_platform_stats()
returns table (
  total_companies bigint,
  total_projects bigint,
  total_users bigint,
  total_orders bigint
) as $$
  select
    count(distinct c.id) as total_companies,
    count(distinct p.id) as total_projects,
    count(distinct pr.id) as total_users,
    count(distinct o.id) as total_orders
  from companies c
  left join projects p on c.id = p.company_id
  left join profiles pr on c.id = pr.company_id
  left join orders o on c.id = o.company_id;
$$ language sql stable;

-- ============================================================================
-- Migration Complete!
-- ============================================================================
