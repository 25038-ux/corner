# Hangout database contract

Migrations: `migrations/202612100001_hangout.sql` followed by
`migrations/202612100002_map_avatars_visits.sql` and
`migrations/202612100003_realtime.sql`. These require a Supabase database
with PostgreSQL 15+ and its standard `auth`, `anon`, and `authenticated` roles.
The migration is a one-time migration, not an idempotent seed script.

## Auth and access

Use Supabase email/password authentication, email confirmation, and password
recovery. Set the application's actual callback URLs in Supabase Auth. The signup
trigger creates a profile using optional `options.data.display_name`; the migration
also creates missing profiles for existing accounts. Email and password information
remain in `auth.users`, never in public profiles.

The browser needs only the project URL and publishable/anon key. Never include a
service-role or secret key. Disable anonymous sign-ins for this email-auth MVP.
Anonymous visitors cannot read application tables or call mutation RPCs. A successful
signup may have no session until email confirmation; show a check-email state then.

Authenticated users may read public profile fields. They may update only their own
`username`, `display_name`, `bio`, `avatar_url`, `avatar_style`, and `city`. Avatar
style is one of `sunny`, `chill`, `spark`, or `bold`. All other mutations use
RPCs. Do not insert/update/delete hangouts, participants, or friendships directly.

## Types

UUIDs and timestamps are strings in the browser. Timestamps are ISO 8601 instants;
send an explicit UTC offset and format them in the viewer's timezone.

```ts
type Visibility = "public" | "friends";
type HangoutStatus = "active" | "canceled";
type Category = "coffee" | "food" | "games" | "outdoors" | "sports" | "culture" | "other";
type FriendshipStatus = "pending" | "accepted";

interface Profile {
  id: string;
  username: string | null;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  avatar_style: "sunny" | "chill" | "spark" | "bold";
  city: string;
  created_at: string;
  updated_at: string;
}

interface Hangout {
  id: string;
  host_id: string;
  title: string;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  starts_at: string;
  capacity: number;
  visibility: Visibility;
  category: Category;
  status: HangoutStatus;
  created_at: string;
  updated_at: string;
}

interface Participant {
  hangout_id: string;
  user_id: string;
  joined_at: string;
}

interface Friendship {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: FriendshipStatus;
  created_at: string;
  accepted_at: string | null;
}

interface HangoutDetails extends Hangout {
  host_display_name: string;
  host_username: string | null;
  host_avatar_url: string | null;
  participant_count: number;
  spots_remaining: number;
  is_joined: boolean;
  is_host: boolean;
  visit_count: number;
  is_visited: boolean;
}

interface HangoutInput {
  p_title: string;
  p_description: string;
  p_location: string;
  p_latitude: number;
  p_longitude: number;
  p_starts_at: string;
  p_capacity: number;
  p_visibility: Visibility;
  p_category: Category;
}
```

Profile limits: username is nullable or 3–24 lowercase letters/numbers/underscores;
display name is 1–60 nonblank characters; bio is at most 280; city at most 80;
avatar URL is nullable or an HTTPS URL at most 2048 characters.

Hangout limits: title is 3–100 nonblank characters; description at most 2000;
location is a 1–160 character venue label; latitude is between -90 and 90 and
longitude between -180 and 180; capacity is an integer from 2–100 and
**includes the host**. Create/edit requires a future start time. The host is inserted
as a participant atomically when creating a hangout.

## Read queries

- Discovery: select `hangout_details`, filter `status = active` and `starts_at > now`,
  order by `starts_at`, and paginate. Optional category filters use the enum above.
- My plans: select `hangout_details` with `is_joined = true`; include canceled/past
  rows when showing history. `is_host = true` finds hosted plans.
- Detail: select `hangout_details` by `id` with `.maybeSingle()`. Missing/inaccessible
  returns no row; do not treat this as a network error.
- Attendees: select `participants` filtered by `hangout_id`, with
  `profile:profiles!participants_user_id_fkey(*)` if profiles are needed.
- Hot places: rank by `visit_count` from `hangout_details`. This counts unique
  participant check-ins, not detail-page views. `is_visited` is the caller's own
  check-in state. Call `visit_hangout(p_hangout_id)` only after joining; repeat
  check-ins by the same participant do not increase the count.
- Friends/requests: select `friendships`; RLS returns only the caller's rows.
  Determine the other person from the requester/addressee IDs and fetch profiles.
  `status = accepted` is symmetric friendship, regardless of who requested it.

The `hangout_details` view uses `security_invoker = true`, so it preserves table RLS.
Public means discoverable to all signed-in users. Friends-only discovery and new
joins require an accepted friendship with the host. **Confirmed participants retain
access after an unfriend or a public-to-friends visibility change**; leaving removes
that membership-based access. Canceled hangouts are visible only to their host and
remaining participants. Anyone who can view a hangout can view its participant list.

## Mutation RPCs

Use the exact argument names below. Apply `.single()` to composite-returning RPCs
to obtain one object; boolean-returning RPCs do not need it. Refresh the relevant
view/relationship query after successful mutations rather than trusting stale counts.

| RPC | Arguments | SQL return / behavior |
|---|---|---|
| `create_hangout` | `HangoutInput` (including coordinates) | `Hangout`; creates host attendance in the same transaction |
| `update_hangout` | `HangoutInput` (including coordinates) plus `p_hangout_id: string` | `Hangout`; only host, upcoming/active only; cannot shrink below attendance |
| `cancel_hangout` | `p_hangout_id: string` | `Hangout`; host only, idempotent; keeps attendance/history |
| `join_hangout` | `p_hangout_id: string` | `Participant`; caller only; checks visibility, date, status, capacity; repeated active join is idempotent |
| `leave_hangout` | `p_hangout_id: string` | `boolean`; true if caller's attendance was removed; false if already absent; host must cancel instead |
| `visit_hangout` | `p_hangout_id: string` | `void`; joined participants only; records at most one visit per person and hangout |
| `request_friendship` | `p_addressee_id: string` | `Friendship`; repeat or opposite request returns existing row, never auto-accepts |
| `respond_to_friendship` | `p_friendship_id: string`, `p_accept: boolean` | `boolean`; recipient only; true accepts, false declines/deletes |
| `remove_friendship` | `p_friendship_id: string` | `boolean`; sender cancels pending request; either party removes accepted friendship |

Hosts cannot transfer ownership or delete a plan through the client. Cancellation
cannot be reversed. Declined requests are deleted, so a new request is possible.
Blocking, moderation, messaging, notifications, invitations, waitlists, recurring
plans, uploads, device geolocation, and payment features are outside this initial contract.

RPC errors use `42501` for unauthorized/unavailable actions, `22023` for invalid
state or input (including full/closed hangouts), and standard constraint codes for
field limits (`23514`), missing fields (`23502`), or duplicate usernames (`23505`).
Show the supplied error message; never optimistically claim a successful join on error.

## Verification

These migrations were reviewed statically. They have not been applied to a live project.
No local PostgreSQL CLI/server was available and Docker's local engine was stopped,
so database execution is **not yet verified**.

After applying the migration to a disposable local Supabase database, run
`tests/rls.sql` with a PostgreSQL administrator connection and stop-on-error enabled.
The script creates synthetic users inside a transaction, switches to actual client
roles, asserts access/state behavior, and rolls all fixtures back. Example PowerShell:

```powershell
psql $env:LOCAL_SUPABASE_DB_URL -v ON_ERROR_STOP=1 -f supabase/tests/rls.sql
```

Also verify concurrency using two independent connections and a future public
hangout with capacity 2 whose host is the sole participant:

1. Session A: begin, set the authenticated JWT subject to user A, call `join_hangout`,
   and leave the transaction open.
2. Session B: authenticate as user B and call `join_hangout`. It must wait for A.
3. Commit A. B must fail with “This hangout is full.” The attendee count must be 2.
4. Repeat with A rolling back; B must then succeed. Also race a capacity decrease
   and a cancellation against a join; no successful result may exceed capacity or
   add attendance after the cancellation transaction has won the parent-row lock.

Every capacity-changing RPC locks the same hangout row before counting/mutating.
The test must use the `authenticated` role and session claims; testing only as
`postgres` or a service role would bypass the client permissions being verified.

The access model follows Supabase's [RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security)
and [function privilege guidance](https://supabase.com/docs/guides/database/functions).
Capacity serialization uses PostgreSQL [row locks](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS).

## Realtime invalidation

The third migration adds `hangouts`, `participants`, `friendships`, `profiles`, and
`hangout_visits` to the `supabase_realtime` publication. In live mode the browser
opens one authenticated Postgres Changes channel only while data listeners are
active. It closes the channel after sign-out or the last listener unsubscribe.
Changes invalidate cached app state; the client ignores event payloads and rereads
through the existing RLS-protected queries. Demo mode continues to use localStorage
and its browser `storage` event; it does not simulate Supabase Realtime.

The subscription includes DELETE events for invalidation. Supabase cannot apply RLS
to a deleted row; with default replica identity, delete payloads contain only primary
key fields. The client does not use those fields. Do not set `REPLICA IDENTITY FULL`
or publish full private rows through a public Broadcast channel for this flow. Realtime
authorization is checked against RLS when the subscription joins and refreshed with
the session JWT; a policy change may not take effect on an already connected channel
until its access token is refreshed.

Applying the migration and configuring the real Supabase URL and publishable key are
required to activate live Realtime. The schema migration has not been applied to a
live project.
