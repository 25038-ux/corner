-- Enable authenticated Postgres Changes invalidations for the app's RLS tables.
-- Clients subscribe with their normal authenticated Supabase session and always
-- reread through RLS; this migration adds no broadcast channel or public payload.
begin;

do $$
declare
  v_table text;
begin
  if not exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime') then
    execute 'create publication supabase_realtime';
  end if;

  foreach v_table in array array['hangouts', 'participants', 'friendships', 'profiles', 'hangout_visits'] loop
    if not exists (
      select 1 from pg_catalog.pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = v_table
    ) then
      execute pg_catalog.format('alter publication supabase_realtime add table public.%I', v_table);
    end if;
  end loop;
end;
$$;

-- DEFAULT replica identity emits only primary key columns for DELETE, avoiding
-- unnecessary disclosure of the removed row's fields. Clients ignore payloads.
commit;
