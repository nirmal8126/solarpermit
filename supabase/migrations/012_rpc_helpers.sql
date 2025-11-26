
create or replace function get_company_projects(cid uuid)
returns setof projects as $$
  select * from projects where company_id = cid;
$$ language sql stable;
