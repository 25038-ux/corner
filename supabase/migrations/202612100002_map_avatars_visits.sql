-- Map coordinates, selectable profile avatars, and participant check-ins.
begin;

alter table public.hangouts
  add column latitude double precision not null default 38.722,
  add column longitude double precision not null default -9.142,
  add constraint hangouts_latitude_range check (latitude between -90 and 90),
  add constraint hangouts_longitude_range check (longitude between -180 and 180);

alter table public.profiles
  add column avatar_style text not null default 'sunny'
    check (avatar_style in ('sunny', 'chill', 'spark', 'bold'));
grant update (username, display_name, bio, avatar_url, avatar_style, city) on public.profiles to authenticated;

create table public.hangout_visits (
  hangout_id uuid not null references public.hangouts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  visited_at timestamptz not null default now(),
  primary key (hangout_id, user_id)
);
alter table public.hangout_visits enable row level security;
revoke all on public.hangout_visits from public, anon, authenticated;
create policy hangout_visits_read_visible on public.hangout_visits
for select to authenticated using (hangout_private.can_view_hangout(hangout_id));
grant select on public.hangout_visits to authenticated;

drop view public.hangout_details;
create view public.hangout_details with (security_invoker = true) as
select
  h.id, h.host_id, h.title, h.description, h.location, h.latitude, h.longitude,
  h.starts_at, h.capacity, h.visibility, h.category, h.status, h.created_at, h.updated_at,
  host.display_name as host_display_name, host.username as host_username,
  host.avatar_url as host_avatar_url, host.avatar_style as host_avatar_style,
  attendance.participant_count,
  greatest(h.capacity - attendance.participant_count, 0) as spots_remaining,
  attendance.is_joined, h.host_id = (select auth.uid()) as is_host,
  visits.visit_count, visits.is_visited
from public.hangouts h
join public.profiles host on host.id = h.host_id
cross join lateral (
  select count(*)::integer as participant_count,
    coalesce(bool_or(p.user_id = (select auth.uid())), false) as is_joined
  from public.participants p where p.hangout_id = h.id
) attendance
cross join lateral (
  select count(*)::integer as visit_count,
    exists(select 1 from public.hangout_visits mine
      where mine.hangout_id = h.id and mine.user_id = (select auth.uid())) as is_visited
  from public.hangout_visits v where v.hangout_id = h.id
) visits;
grant select on public.hangout_details to authenticated;

-- Replace signatures so every new or edited plan stores the user-selected map pin.
drop function public.create_hangout(text, text, text, timestamptz, integer, public.hangout_visibility, public.hangout_category);
create function public.create_hangout(
  p_title text, p_description text, p_location text, p_latitude double precision,
  p_longitude double precision, p_starts_at timestamptz, p_capacity integer,
  p_visibility public.hangout_visibility, p_category public.hangout_category
) returns public.hangouts language plpgsql security definer set search_path = '' as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_hangout public.hangouts;
begin
  if p_starts_at is null or p_starts_at <= pg_catalog.clock_timestamp() then
    raise exception using errcode = '22023', message = 'Choose a future start time.';
  end if;
  if p_capacity is null or p_capacity not between 2 and 100 then
    raise exception using errcode = '22023', message = 'Capacity must be between 2 and 100, including you.';
  end if;
  if p_latitude is null or p_latitude not between -90 and 90 or p_longitude is null or p_longitude not between -180 and 180 then
    raise exception using errcode = '22023', message = 'Choose a valid map location.';
  end if;
  insert into public.hangouts(host_id, title, description, location, latitude, longitude, starts_at, capacity, visibility, category)
  values(v_user_id, btrim(p_title), coalesce(p_description, ''), btrim(p_location), p_latitude, p_longitude,
    p_starts_at, p_capacity, p_visibility, p_category) returning * into v_hangout;
  insert into public.participants(hangout_id, user_id) values(v_hangout.id, v_user_id);
  return v_hangout;
end;
$$;

drop function public.update_hangout(uuid, text, text, text, timestamptz, integer, public.hangout_visibility, public.hangout_category);
create function public.update_hangout(
  p_hangout_id uuid, p_title text, p_description text, p_location text,
  p_latitude double precision, p_longitude double precision, p_starts_at timestamptz,
  p_capacity integer, p_visibility public.hangout_visibility, p_category public.hangout_category
) returns public.hangouts language plpgsql security definer set search_path = '' as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_hangout public.hangouts;
  v_count integer;
begin
  select * into v_hangout from public.hangouts where id = p_hangout_id for update;
  if not found or v_hangout.host_id <> v_user_id then
    raise exception using errcode = '42501', message = 'Only the host can edit this hangout.';
  end if;
  if v_hangout.status <> 'active' or v_hangout.starts_at <= pg_catalog.clock_timestamp() then
    raise exception using errcode = '22023', message = 'Only upcoming active hangouts can be edited.';
  end if;
  if p_starts_at is null or p_starts_at <= pg_catalog.clock_timestamp() then
    raise exception using errcode = '22023', message = 'Choose a future start time.';
  end if;
  if p_capacity is null or p_capacity not between 2 and 100 then
    raise exception using errcode = '22023', message = 'Capacity must be between 2 and 100, including you.';
  end if;
  if p_latitude is null or p_latitude not between -90 and 90 or p_longitude is null or p_longitude not between -180 and 180 then
    raise exception using errcode = '22023', message = 'Choose a valid map location.';
  end if;
  select count(*)::integer into v_count from public.participants where hangout_id = p_hangout_id;
  if p_capacity < v_count then
    raise exception using errcode = '22023', message = 'Capacity cannot be lower than the number already joining.';
  end if;
  update public.hangouts set title = btrim(p_title), description = coalesce(p_description, ''),
    location = btrim(p_location), latitude = p_latitude, longitude = p_longitude,
    starts_at = p_starts_at, capacity = p_capacity, visibility = p_visibility, category = p_category
  where id = p_hangout_id returning * into v_hangout;
  return v_hangout;
end;
$$;

create function public.visit_hangout(p_hangout_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_locked_id uuid;
begin
  -- Serialize against leave and plan deletion so a check-in cannot race a departure.
  select id into v_locked_id from public.hangouts where id = p_hangout_id for update;
  if not found then
    raise exception using errcode = '42501', message = 'This hangout is unavailable.';
  end if;
  if not exists(select 1 from public.participants p where p.hangout_id = p_hangout_id and p.user_id = v_user_id) then
    raise exception using errcode = '42501', message = 'Join this hangout before checking in.';
  end if;
  insert into public.hangout_visits(hangout_id, user_id) values(p_hangout_id, v_user_id)
  on conflict (hangout_id, user_id) do nothing;
end;
$$;

revoke all on function public.create_hangout(text, text, text, double precision, double precision, timestamptz, integer, public.hangout_visibility, public.hangout_category),
  public.update_hangout(uuid, text, text, text, double precision, double precision, timestamptz, integer, public.hangout_visibility, public.hangout_category),
  public.visit_hangout(uuid) from public, anon, authenticated;
grant execute on function public.create_hangout(text, text, text, double precision, double precision, timestamptz, integer, public.hangout_visibility, public.hangout_category),
  public.update_hangout(uuid, text, text, text, double precision, double precision, timestamptz, integer, public.hangout_visibility, public.hangout_category),
  public.visit_hangout(uuid) to authenticated;

comment on table public.hangout_visits is 'Unique participant check-ins; views do not count as visits.';
comment on view public.hangout_details is 'Caller-specific RLS-protected hangout summary including unique participant check-ins.';
commit;
