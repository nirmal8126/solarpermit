-- Fix profiles RLS policies to allow signup

-- Drop existing policies
drop policy if exists "profiles_isolation" on profiles;

-- Allow users to read their own profile
create policy "profiles_select_own" on profiles
  for select using (id = auth.uid());

-- Allow users to insert their own profile during signup
create policy "profiles_insert_own" on profiles
  for insert with check (id = auth.uid());

-- Allow users to update their own profile
create policy "profiles_update_own" on profiles
  for update using (id = auth.uid());

-- Fix companies RLS - allow insert during signup
alter table companies enable row level security;

drop policy if exists "companies_select" on companies;
drop policy if exists "companies_insert" on companies;

create policy "companies_select" on companies
  for select using (
    id in (select company_id from profiles where id = auth.uid())
  );

create policy "companies_insert" on companies
  for insert with check (true);

create policy "companies_update" on companies
  for update using (
    id in (select company_id from profiles where id = auth.uid())
  );

-- Fix projects RLS
drop policy if exists "company_isolation" on projects;

create policy "projects_all" on projects
  for all using (
    company_id in (select company_id from profiles where id = auth.uid())
  );
