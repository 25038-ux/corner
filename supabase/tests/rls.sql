-- Run only in a disposable local Supabase database AFTER the migration.
-- Requires an administrator connection. All fixtures are rolled back.
-- psql: use -v ON_ERROR_STOP=1 so a failed assertion stops the run.
begin;

create temporary table hangout_test_ids (name text primary key, id uuid not null);
grant select, insert, update on hangout_test_ids to authenticated;

create function pg_temp.assert_true(p_condition boolean, p_message text)
returns void language plpgsql as $$
begin
  if p_condition is not true then
    raise exception 'Assertion failed: %', p_message;
  end if;
end;
$$;
grant execute on function pg_temp.assert_true(boolean, text) to authenticated, anon;

-- The insert intentionally fails instead of touching any existing fixture IDs.
insert into auth.users (id, aud, role, email, email_confirmed_at, raw_user_meta_data)
values
  ('c0de0000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'host@hangout.test', now(), '{"display_name":"Test host"}'),
  ('c0de0000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'alice@hangout.test', now(), '{"display_name":"Test Alice"}'),
  ('c0de0000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'bob@hangout.test', now(), '{"display_name":"Test Bob"}');

select pg_temp.assert_true(
  (select count(*) = 3 from public.profiles where id in (
    'c0de0000-0000-4000-8000-000000000001',
    'c0de0000-0000-4000-8000-000000000002',
    'c0de0000-0000-4000-8000-000000000003'
  )), 'signup trigger creates profiles'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', 'c0de0000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"c0de0000-0000-4000-8000-000000000001","role":"authenticated"}', true);

insert into hangout_test_ids
select 'public', id from public.create_hangout(
  'Public coffee', '', 'Test cafe', 38.722, -9.142, now() + interval '7 days', 2, 'public', 'coffee'
);
insert into hangout_test_ids
select 'private', id from public.create_hangout(
  'Friends picnic', '', 'Test park', 38.722, -9.142, now() + interval '7 days', 3, 'friends', 'outdoors'
);
insert into hangout_test_ids
select 'alice_friendship', id from public.request_friendship('c0de0000-0000-4000-8000-000000000002');
insert into hangout_test_ids
select 'bob_friendship', id from public.request_friendship('c0de0000-0000-4000-8000-000000000003');

select pg_temp.assert_true(
  (select participant_count = 1 and spots_remaining = 1 and is_host and is_joined
   from public.hangout_details where id = (select id from hangout_test_ids where name = 'public')),
  'host occupies one place automatically'
);

do $$ begin
  begin
    perform public.respond_to_friendship((select id from hangout_test_ids where name = 'alice_friendship'), true);
    raise exception 'Sender incorrectly accepted own request';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.leave_hangout((select id from hangout_test_ids where name = 'public'));
    raise exception 'Host incorrectly left plan';
  exception when invalid_parameter_value then null;
  end;
end; $$;

-- Alice: a pending request grants no friends-only access.
select set_config('request.jwt.claim.sub', 'c0de0000-0000-4000-8000-000000000002', true);
select set_config('request.jwt.claims', '{"sub":"c0de0000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select pg_temp.assert_true(
  not exists (select 1 from public.hangout_details where id = (select id from hangout_test_ids where name = 'private')),
  'pending friendship does not reveal private plan'
);

do $$ begin
  begin
    perform public.join_hangout((select id from hangout_test_ids where name = 'private'));
    raise exception 'Nonfriend incorrectly joined private plan';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.participants(hangout_id, user_id)
    values ((select id from hangout_test_ids where name = 'public'), auth.uid());
    raise exception 'Direct participant insert incorrectly allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.hangouts set host_id = auth.uid()
    where id = (select id from hangout_test_ids where name = 'public');
    raise exception 'Direct ownership change incorrectly allowed';
  exception when insufficient_privilege then null;
  end;
end; $$;

select public.join_hangout((select id from hangout_test_ids where name = 'public'));
select public.join_hangout((select id from hangout_test_ids where name = 'public'));
select pg_temp.assert_true(
  (select participant_count = 2 and spots_remaining = 0 and is_joined
   from public.hangout_details where id = (select id from hangout_test_ids where name = 'public')),
  'repeated join does not double count'
);

do $$
declare v_rows integer;
begin
  update public.profiles set display_name = 'Attempted overwrite'
  where id = 'c0de0000-0000-4000-8000-000000000001';
  get diagnostics v_rows = row_count;
  perform pg_temp.assert_true(v_rows = 0, 'profile updates are owner-only');
  begin
    perform public.cancel_hangout((select id from hangout_test_ids where name = 'public'));
    raise exception 'Nonhost incorrectly canceled plan';
  exception when insufficient_privilege then null;
  end;
end; $$;

update public.profiles set display_name = 'Alice updated' where id = auth.uid();
select pg_temp.assert_true(
  (select display_name = 'Alice updated' from public.profiles where id = auth.uid()),
  'own profile fields are editable'
);
select public.respond_to_friendship((select id from hangout_test_ids where name = 'alice_friendship'), true);
select public.join_hangout((select id from hangout_test_ids where name = 'private'));
select pg_temp.assert_true(
  (select id = (select id from hangout_test_ids where name = 'alice_friendship')
   from public.request_friendship('c0de0000-0000-4000-8000-000000000001')),
  'reversed request returns existing friendship'
);
select pg_temp.assert_true(
  not exists (select 1 from public.friendships where id = (select id from hangout_test_ids where name = 'bob_friendship')),
  'third-party friendship is hidden'
);

-- Bob: public capacity is enforced; private plans need an accepted relationship.
select set_config('request.jwt.claim.sub', 'c0de0000-0000-4000-8000-000000000003', true);
select set_config('request.jwt.claims', '{"sub":"c0de0000-0000-4000-8000-000000000003","role":"authenticated"}', true);
do $$ begin
  begin
    perform public.join_hangout((select id from hangout_test_ids where name = 'public'));
    raise exception 'Full plan incorrectly accepted another person';
  exception when invalid_parameter_value then null;
  end;
end; $$;
select pg_temp.assert_true(
  not exists (select 1 from public.participants where hangout_id = (select id from hangout_test_ids where name = 'private')),
  'private attendee list is hidden from nonfriends'
);
select public.respond_to_friendship((select id from hangout_test_ids where name = 'bob_friendship'), true);
select public.join_hangout((select id from hangout_test_ids where name = 'private'));

-- Host cannot shrink capacity below the actual three participants.
select set_config('request.jwt.claim.sub', 'c0de0000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"c0de0000-0000-4000-8000-000000000001","role":"authenticated"}', true);
do $$ begin
  begin
    perform public.update_hangout(
      (select id from hangout_test_ids where name = 'private'), 'Friends picnic', '',
      'Test park', 38.722, -9.142, now() + interval '7 days', 2, 'friends', 'outdoors'
    );
    raise exception 'Capacity incorrectly shrunk below attendance';
  exception when invalid_parameter_value then null;
  end;
end; $$;
select public.cancel_hangout((select id from hangout_test_ids where name = 'public'));
select public.cancel_hangout((select id from hangout_test_ids where name = 'public'));

-- Alice retains the confirmed private plan after unfriend, until leaving it.
select set_config('request.jwt.claim.sub', 'c0de0000-0000-4000-8000-000000000002', true);
select set_config('request.jwt.claims', '{"sub":"c0de0000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select public.remove_friendship((select id from hangout_test_ids where name = 'alice_friendship'));
select pg_temp.assert_true(
  exists (select 1 from public.hangout_details where id = (select id from hangout_test_ids where name = 'private')),
  'confirmed participant retains private plan after unfriend'
);
select pg_temp.assert_true(
  (select status = 'canceled' from public.hangout_details where id = (select id from hangout_test_ids where name = 'public')),
  'participant can see canceled plan'
);
select pg_temp.assert_true(
  public.leave_hangout((select id from hangout_test_ids where name = 'private')),
  'leave removes own participation'
);
select pg_temp.assert_true(
  not public.leave_hangout((select id from hangout_test_ids where name = 'private')),
  'repeated leave is a no-op'
);
select pg_temp.assert_true(
  not exists (select 1 from public.hangout_details where id = (select id from hangout_test_ids where name = 'private')),
  'leaving removes membership-based private access'
);

-- Bob was never in the canceled public plan; it is now hidden and closed.
select set_config('request.jwt.claim.sub', 'c0de0000-0000-4000-8000-000000000003', true);
select set_config('request.jwt.claims', '{"sub":"c0de0000-0000-4000-8000-000000000003","role":"authenticated"}', true);
select pg_temp.assert_true(
  not exists (select 1 from public.hangout_details where id = (select id from hangout_test_ids where name = 'public')),
  'canceled plan hidden from nonparticipants'
);
do $$ begin
  begin
    perform public.join_hangout((select id from hangout_test_ids where name = 'public'));
    raise exception 'Canceled plan incorrectly accepted join';
  exception when invalid_parameter_value then null;
  end;
end; $$;

reset role;
set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claims', '{}', true);
do $$ begin
  begin
    perform 1 from public.profiles;
    raise exception 'Anonymous profile read incorrectly allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.create_hangout('Anonymous plan', '', 'Cafe', 38.722, -9.142, now() + interval '1 day', 2, 'public', 'coffee');
    raise exception 'Anonymous mutation incorrectly allowed';
  exception when insufficient_privilege then null;
  end;
end; $$;

reset role;
select 'All sequential RLS/RPC assertions passed; fixtures will be rolled back.' as result;
rollback;
