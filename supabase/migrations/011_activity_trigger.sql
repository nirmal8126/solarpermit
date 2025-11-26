
create or replace function log_project_activity()
returns trigger as $$
begin
  insert into project_activity(id, project_id, type, message)
  values (gen_random_uuid(), NEW.project_id, TG_OP, 'Project updated');
  return NEW;
end;
$$ language plpgsql;

create trigger trg_log_project_activity
after update on projects
for each row execute procedure log_project_activity();
