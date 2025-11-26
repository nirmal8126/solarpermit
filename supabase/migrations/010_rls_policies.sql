
create policy "company_isolation" on projects
  for all using (company_id = auth.uid());

create policy "profiles_isolation" on profiles
  for select using (id = auth.uid());

create policy "tasks_company" on project_tasks
  for all using (
    project_id in (select id from projects where company_id = auth.uid())
  );
