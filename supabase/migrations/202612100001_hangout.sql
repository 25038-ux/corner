-- Hangout foundation. Apply to a Supabase project through its migration workflow.
-- No service-role credential is needed in the browser.
begin;

create schema if not exists hangout_private;
revoke all on schema hangout_private from public, anon, authenticated;
grant usage on schema hangout_private to authenticated;

create type public.hangout_visibility as enum ('public', 'friends');
create type public.hangout_status as enum ('active', 'canceled');
create type public.hangout_category as enum (
  'coffee', 'food', 'games', 'outdoors', 'sports', 'culture', 'other'
);
create type public.friendship_status as enum ('pending', 'accepted');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null default 'Hangout member'
    check (char_length(btrim(display_name)) between 1 and 60),
  bio text not null default '' check (char_length(bio) <= 280),
  avatar_url text check (
    avatar_url is null or
    (char_length(avatar_url) <= 2048 and avatar_url ~ '^https://')
  ),
  city text not null default '' check (char_length(city) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.hangouts (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 3 and 100),
  description text not null default '' check (char_length(description) <= 2000),
  location text not null check (char_length(btrim(location)) between 1 and 160),
  starts_at timestamptz not null,
  capacity integer not null check (capacity between 2 and 100),
  visibility public.hangout_visibility not null default 'public',
  category public.hangout_category not null default 'other',
  status public.hangout_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.participants (
  hangout_id uuid not null references public.hangouts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (hangout_id, user_id)
);

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status public.friendship_status not null default 'pending',
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  constraint friendships_distinct_users check (requester_id <> addressee_id),
  constraint friendships_acceptance_timestamp check (
    (status = 'pending' and accepted_at is null) or
    (status = 'accepted' and accepted_at is not null)
  )
);

-- One relationship per unordered pair, including opposite simultaneous requests.
create unique index friendships_unique_pair on public.friendships (
  least(requester_id, addressee_id), greatest(requester_id, addressee_id)
);
create index friendships_requester_status_idx on public.friendships(requester_id, status);
create index friendships_addressee_status_idx on public.friendships(addressee_id, status);
create index hangouts_status_starts_at_idx on public.hangouts(status, starts_at);
create index hangouts_host_id_idx on public.hangouts(host_id);
create index participants_user_id_idx on public.participants(user_id);

create function hangout_private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.clock_timestamp();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function hangout_private.touch_updated_at();

create trigger hangouts_touch_updated_at
before update on public.hangouts
for each row execute function hangout_private.touch_updated_at();

-- Metadata is untrusted display text, never an authorization source.
create function hangout_private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(left(btrim(new.raw_user_meta_data ->> 'display_name'), 60), ''),
      'Hangout member'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger hangout_auth_user_created
after insert on auth.users
for each row execute function hangout_private.handle_new_user();

-- Support accounts created before this migration as well as new signups.
insert into public.profiles (id, display_name)
select
  id,
  coalesce(
    nullif(left(btrim(raw_user_meta_data ->> 'display_name'), 60), ''),
    'Hangout member'
  )
from auth.users
on conflict (id) do nothing;

create function hangout_private.require_user()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Sign in to continue.';
  end if;
  return v_user_id;
end;
$$;

-- These helpers avoid recursive policies. They are in an unexposed schema and
-- only answer questions about the caller, never an arbitrary supplied user ID.
create function hangout_private.is_friend(p_other_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.friendships f
    where f.status = 'accepted'
      and (
        (f.requester_id = auth.uid() and f.addressee_id = p_other_user_id) or
        (f.addressee_id = auth.uid() and f.requester_id = p_other_user_id)
      )
  );
$$;

create function hangout_private.can_view_hangout(p_hangout_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.hangouts h
    where h.id = p_hangout_id
      and (
        h.host_id = auth.uid()
        or exists (
          select 1 from public.participants p
          where p.hangout_id = h.id and p.user_id = auth.uid()
        )
        or (
          h.status = 'active'
          and (h.visibility = 'public' or hangout_private.is_friend(h.host_id))
        )
      )
  );
$$;

alter table public.profiles enable row level security;
alter table public.hangouts enable row level security;
alter table public.participants enable row level security;
alter table public.friendships enable row level security;

create policy profiles_read_authenticated on public.profiles
for select to authenticated using (true);

create policy profiles_update_self on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy hangouts_read_visible on public.hangouts
for select to authenticated
using (hangout_private.can_view_hangout(id));

create policy participants_read_visible on public.participants
for select to authenticated
using (hangout_private.can_view_hangout(hangout_id));

create policy friendships_read_own on public.friendships
for select to authenticated
using ((select auth.uid()) in (requester_id, addressee_id));

-- Explicit privileges matter in addition to RLS. All plan/relationship writes
-- must pass through the RPCs below; there are no direct client write policies.
revoke all on public.profiles, public.hangouts, public.participants, public.friendships
  from public, anon, authenticated;
grant select on public.profiles, public.hangouts, public.participants, public.friendships
  to authenticated;
grant update (username, display_name, bio, avatar_url, city) on public.profiles
  to authenticated;

-- PostgreSQL 15+ security_invoker preserves underlying table RLS.
create view public.hangout_details
with (security_invoker = true)
as
select
  h.id, h.host_id, h.title, h.description, h.location, h.starts_at, h.capacity,
  h.visibility, h.category, h.status, h.created_at, h.updated_at,
  host.display_name as host_display_name,
  host.username as host_username,
  host.avatar_url as host_avatar_url,
  attendance.participant_count,
  greatest(h.capacity - attendance.participant_count, 0) as spots_remaining,
  attendance.is_joined,
  h.host_id = (select auth.uid()) as is_host
from public.hangouts h
join public.profiles host on host.id = h.host_id
cross join lateral (
  select
    count(*)::integer as participant_count,
    coalesce(bool_or(p.user_id = (select auth.uid())), false) as is_joined
  from public.participants p
  where p.hangout_id = h.id
) attendance;

revoke all on public.hangout_details from public, anon, authenticated;
grant select on public.hangout_details to authenticated;

create function public.create_hangout(
  p_title text,
  p_description text,
  p_location text,
  p_starts_at timestamptz,
  p_capacity integer,
  p_visibility public.hangout_visibility,
  p_category public.hangout_category
)
returns public.hangouts
language plpgsql
security definer
set search_path = ''
as $$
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

  insert into public.hangouts (
    host_id, title, description, location, starts_at, capacity, visibility, category
  ) values (
    v_user_id, btrim(p_title), coalesce(p_description, ''), btrim(p_location),
    p_starts_at, p_capacity, p_visibility, p_category
  ) returning * into v_hangout;

  insert into public.participants (hangout_id, user_id)
  values (v_hangout.id, v_user_id);

  return v_hangout;
end;
$$;

create function public.update_hangout(
  p_hangout_id uuid,
  p_title text,
  p_description text,
  p_location text,
  p_starts_at timestamptz,
  p_capacity integer,
  p_visibility public.hangout_visibility,
  p_category public.hangout_category
)
returns public.hangouts
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_hangout public.hangouts;
  v_count integer;
begin
  select * into v_hangout from public.hangouts
  where id = p_hangout_id for update;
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
  select count(*)::integer into v_count
  from public.participants where hangout_id = p_hangout_id;
  if p_capacity < v_count then
    raise exception using errcode = '22023', message = 'Capacity cannot be lower than the number already joining.';
  end if;

  update public.hangouts set
    title = btrim(p_title), description = coalesce(p_description, ''),
    location = btrim(p_location), starts_at = p_starts_at, capacity = p_capacity,
    visibility = p_visibility, category = p_category
  where id = p_hangout_id
  returning * into v_hangout;
  return v_hangout;
end;
$$;

create function public.cancel_hangout(p_hangout_id uuid)
returns public.hangouts
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_hangout public.hangouts;
begin
  select * into v_hangout from public.hangouts
  where id = p_hangout_id for update;
  if not found or v_hangout.host_id <> v_user_id then
    raise exception using errcode = '42501', message = 'Only the host can cancel this hangout.';
  end if;
  if v_hangout.status = 'canceled' then
    return v_hangout;
  end if;
  update public.hangouts set status = 'canceled'
  where id = p_hangout_id returning * into v_hangout;
  return v_hangout;
end;
$$;

create function public.join_hangout(p_hangout_id uuid)
returns public.participants
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_hangout public.hangouts;
  v_participant public.participants;
  v_count integer;
begin
  -- Every capacity-changing RPC locks this same parent row first. Count and
  -- insert are separate SQL statements after the lock in this transaction.
  select * into v_hangout from public.hangouts
  where id = p_hangout_id for update;
  if not found then
    raise exception using errcode = '42501', message = 'This hangout is unavailable.';
  end if;

  select * into v_participant from public.participants
  where hangout_id = p_hangout_id and user_id = v_user_id;

  if v_hangout.visibility = 'friends' and v_hangout.host_id <> v_user_id
     and v_participant.user_id is null then
    -- Hold the accepted friendship against concurrent deletion until this
    -- joining transaction completes. No friendship RPC locks a hangout row.
    perform 1 from public.friendships f
    where f.status = 'accepted' and (
      (f.requester_id = v_user_id and f.addressee_id = v_hangout.host_id) or
      (f.addressee_id = v_user_id and f.requester_id = v_hangout.host_id)
    ) for key share;
    if not found then
      raise exception using errcode = '42501', message = 'This hangout is unavailable.';
    end if;
  end if;

  if v_hangout.status <> 'active' or v_hangout.starts_at <= pg_catalog.clock_timestamp() then
    raise exception using errcode = '22023', message = 'This hangout is no longer open to join.';
  end if;
  if v_participant.user_id is not null then
    return v_participant;
  end if;

  select count(*)::integer into v_count
  from public.participants where hangout_id = p_hangout_id;
  if v_count >= v_hangout.capacity then
    raise exception using errcode = '22023', message = 'This hangout is full.';
  end if;

  insert into public.participants (hangout_id, user_id)
  values (p_hangout_id, v_user_id) returning * into v_participant;
  return v_participant;
end;
$$;

create function public.leave_hangout(p_hangout_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_hangout public.hangouts;
  v_removed integer;
begin
  select * into v_hangout from public.hangouts
  where id = p_hangout_id for update;
  if not found then
    return false;
  end if;
  if v_hangout.host_id = v_user_id then
    raise exception using errcode = '22023', message = 'Hosts must cancel their hangout instead of leaving.';
  end if;
  delete from public.participants
  where hangout_id = p_hangout_id and user_id = v_user_id;
  get diagnostics v_removed = row_count;
  return v_removed > 0;
end;
$$;

create function public.request_friendship(p_addressee_id uuid)
returns public.friendships
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_friendship public.friendships;
begin
  if p_addressee_id is null or p_addressee_id = v_user_id then
    raise exception using errcode = '22023', message = 'Choose another person to add as a friend.';
  end if;
  if not exists (select 1 from public.profiles where id = p_addressee_id) then
    raise exception using errcode = '22023', message = 'This person is unavailable.';
  end if;

  -- Repeated or crossed requests return the existing relationship. They do not
  -- auto-accept an incoming request; only its addressee may explicitly accept.
  insert into public.friendships as existing (requester_id, addressee_id)
  values (v_user_id, p_addressee_id)
  on conflict ((least(requester_id, addressee_id)), (greatest(requester_id, addressee_id)))
  do update set status = existing.status
  returning * into v_friendship;
  return v_friendship;
end;
$$;

create function public.respond_to_friendship(p_friendship_id uuid, p_accept boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_friendship public.friendships;
begin
  if p_accept is null then
    raise exception using errcode = '22023', message = 'Choose whether to accept the request.';
  end if;
  select * into v_friendship from public.friendships
  where id = p_friendship_id for update;
  if not found or v_friendship.addressee_id <> v_user_id then
    raise exception using errcode = '42501', message = 'Only the recipient can answer this request.';
  end if;
  if v_friendship.status = 'accepted' then
    if p_accept then
      return true;
    end if;
    raise exception using errcode = '22023', message = 'Remove the friendship to stop being friends.';
  end if;
  if p_accept then
    update public.friendships
    set status = 'accepted', accepted_at = pg_catalog.clock_timestamp()
    where id = p_friendship_id;
    return true;
  end if;
  delete from public.friendships where id = p_friendship_id;
  return false;
end;
$$;

create function public.remove_friendship(p_friendship_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := hangout_private.require_user();
  v_friendship public.friendships;
begin
  select * into v_friendship from public.friendships
  where id = p_friendship_id for update;
  if not found then
    return false;
  end if;
  if v_user_id not in (v_friendship.requester_id, v_friendship.addressee_id) then
    raise exception using errcode = '42501', message = 'This friendship is unavailable.';
  end if;
  if v_friendship.status = 'pending' and v_friendship.requester_id <> v_user_id then
    raise exception using errcode = '42501', message = 'Use the request response action to decline.';
  end if;
  delete from public.friendships where id = p_friendship_id;
  return true;
end;
$$;

-- Functions otherwise inherit PUBLIC execution. Revoke both inherited and direct
-- role grants, then grant only intended entry points to signed-in users.
revoke all on all functions in schema hangout_private from public, anon, authenticated;
grant execute on function hangout_private.is_friend(uuid),
  hangout_private.can_view_hangout(uuid) to authenticated;

revoke all on function
  public.create_hangout(text, text, text, timestamptz, integer, public.hangout_visibility, public.hangout_category),
  public.update_hangout(uuid, text, text, text, timestamptz, integer, public.hangout_visibility, public.hangout_category),
  public.cancel_hangout(uuid), public.join_hangout(uuid), public.leave_hangout(uuid),
  public.request_friendship(uuid), public.respond_to_friendship(uuid, boolean),
  public.remove_friendship(uuid)
from public, anon, authenticated;

grant execute on function
  public.create_hangout(text, text, text, timestamptz, integer, public.hangout_visibility, public.hangout_category),
  public.update_hangout(uuid, text, text, text, timestamptz, integer, public.hangout_visibility, public.hangout_category),
  public.cancel_hangout(uuid), public.join_hangout(uuid), public.leave_hangout(uuid),
  public.request_friendship(uuid), public.respond_to_friendship(uuid, boolean),
  public.remove_friendship(uuid)
to authenticated;

comment on table public.hangouts is 'Capacity includes the host. Only RPCs may mutate hangouts.';
comment on column public.hangouts.location is 'User-entered venue label; not automatic device location.';
comment on column public.hangouts.visibility is 'Friends controls discovery and new joins; existing participants retain access.';
comment on view public.hangout_details is 'Caller-specific RLS-protected hangout summary. Signed-in users only.';

commit;
