-- Create enterprise leads table for landing page demo/contact submissions
create table if not exists enterprise_leads (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  company text,
  team_size text,
  message text,
  created_at timestamptz default now(),
  status text default 'new'
);

create index if not exists idx_enterprise_leads_email on enterprise_leads(email);
