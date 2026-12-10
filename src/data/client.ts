import { createClient } from '@supabase/supabase-js';
import { createDemoApi, resetPreviewCache } from './demo';
import { authStorage, closeAuthBrowser, getAuthRedirectUrl, isNative, openAuthUrl } from '../lib/native';
import type { AppData, CreateHangoutInput, Friendship, Hangout, HangoutApi, Profile } from './types';

const env = (import.meta as ImportMeta & { env?: Record<string, string | boolean | undefined> }).env ?? {};
const supabaseUrl = String(env.VITE_SUPABASE_URL ?? '').trim();
const publishableKey = String(env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim();

function checkConfiguration(): string | null {
  if (!supabaseUrl && !publishableKey) return null;
  if (!supabaseUrl || !publishableKey) return 'Set both the Supabase URL and publishable key, then restart the app.';
  try {
    const url = new URL(supabaseUrl);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) {
      return 'Use the HTTPS project URL shown in Supabase.';
    }
  } catch { return 'The Supabase project URL is not valid.'; }
  if (publishableKey.startsWith('sb_secret_')) return 'A secret key cannot be used in the browser. Replace it with your Supabase publishable key.';
  if (publishableKey.split('.').length === 3) {
    try {
      const payload = JSON.parse(atob(publishableKey.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as { role?: string };
      if (payload.role === 'service_role') return 'A service-role key cannot be used in the browser. Replace it with your Supabase publishable key.';
    } catch { /* Supabase will validate other key formats when connecting. */ }
  }
  return null;
}

export const configurationError = checkConfiguration();
export const isDemoMode = !supabaseUrl && !publishableKey;
const supabase = !isDemoMode && !configurationError ? createClient(supabaseUrl, publishableKey, {
  auth: {
    flowType: 'pkce',
    detectSessionInUrl: !isNative,
    storage: authStorage,
  },
}) : null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());
const recoveryListeners = new Set<(value: boolean) => void>();
let passwordRecovery = false;

function setPasswordRecovery(value: boolean): void {
  if (passwordRecovery === value) return;
  passwordRecovery = value;
  recoveryListeners.forEach(listener => listener(value));
}

export function isPasswordRecovery(): boolean {
  return passwordRecovery;
}

export function subscribeToPasswordRecovery(listener: (value: boolean) => void): () => void {
  recoveryListeners.add(listener);
  return () => { recoveryListeners.delete(listener); };
}

type RealtimeChannel = NonNullable<ReturnType<NonNullable<typeof supabase>['channel']>>;
let realtimeChannel: RealtimeChannel | null = null;
let realtimeUserId: string | null = null;
let authenticatedUserId: string | null = null;

function stopRealtime(): void {
  if (!supabase || !realtimeChannel) return;
  const channel = realtimeChannel;
  realtimeChannel = null;
  realtimeUserId = null;
  void supabase.removeChannel(channel);
}

function syncRealtime(): void {
  if (!supabase || listeners.size === 0 || !authenticatedUserId) {
    stopRealtime();
    return;
  }
  if (realtimeChannel && realtimeUserId === authenticatedUserId) return;
  stopRealtime();

  const userId = authenticatedUserId;
  const channel = supabase.channel(`hangout-data:${userId}`);
  for (const table of ['hangouts', 'participants', 'friendships', 'profiles', 'hangout_visits']) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => notify());
  }
  realtimeChannel = channel;
  realtimeUserId = userId;
  channel.subscribe();
}

export function subscribeToDataChanges(listener: () => void): () => void {
  listeners.add(listener);
  syncRealtime();
  return () => {
    listeners.delete(listener);
    syncRealtime();
  };
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', event => {
    if (isDemoMode && event.key === 'hangout.preview.v2') { resetPreviewCache(); notify(); }
  });
}

supabase?.auth.onAuthStateChange((event, session) => {
  // Supabase warns against making auth calls inside this callback. Defer lifecycle
  // work so token refresh/sign-out handlers can finish before channel changes.
  queueMicrotask(() => {
    authenticatedUserId = session?.user.id ?? null;
    if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
    if (event === 'SIGNED_OUT') setPasswordRecovery(false);
    syncRealtime();
    notify();
  });
});

type Row = Record<string, unknown>;
const profileColumns = 'id,display_name,username,bio,avatar_url,avatar_style,city';

function profileFromRow(row: Row): Profile {
  return { id: String(row.id), displayName: String(row.display_name || 'Member'), username: row.username ? String(row.username) : null,
    bio: String(row.bio ?? ''), avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    avatarStyle: (row.avatar_style || 'sunny') as Profile['avatarStyle'], city: String(row.city ?? '') };
}

function hangoutFromRow(row: Row): Hangout {
  return { id: String(row.id), hostId: String(row.host_id), hostName: String(row.host_display_name || 'Member'),
    hostAvatarUrl: row.host_avatar_url ? String(row.host_avatar_url) : null,
    title: String(row.title), description: String(row.description ?? ''), location: String(row.location),
    latitude: Number(row.latitude), longitude: Number(row.longitude), startsAt: String(row.starts_at),
    capacity: Number(row.capacity), visibility: row.visibility as Hangout['visibility'], category: row.category as Hangout['category'],
    status: row.status as Hangout['status'], participantCount: Number(row.participant_count ?? 0), spotsRemaining: Number(row.spots_remaining ?? 0),
    isJoined: Boolean(row.is_joined), isHost: Boolean(row.is_host), visitCount: Number(row.visit_count ?? 0), isVisited: Boolean(row.is_visited) };
}

interface ServiceError { message?: string; code?: string; status?: number }
function userError(error: ServiceError): Error {
  const message = error.message ?? '';
  if (/fetch|network|failed to connect/i.test(message)) return new Error('Could not connect. Check your internet connection and try again.');
  if (error.code === 'PGRST202' || error.code === 'PGRST205' || error.code === '42P01') return new Error('The Supabase database setup is not complete. Apply the Hangout migration before continuing.');
  if (error.code === '23505') return new Error('That name or request already exists. Try another one.');
  if (error.code === '23514') return new Error('One of the details is outside the allowed range. Please check the form.');
  if (error.code === '42501') return new Error('You do not have permission to change this item. Sign in and try again.');
  if (/invalid login credentials/i.test(message)) return new Error('That email and password combination was not recognized.');
  if (/email not confirmed/i.test(message)) return new Error('Confirm your email address before signing in.');
  if (/rate limit|too many requests/i.test(message)) return new Error('Please wait a moment before trying again.');
  if (error.code === 'P0001') return new Error(message || 'This action is no longer available. Refresh and try again.');
  return new Error(message || 'Something went wrong. Please try again.');
}

function client() {
  if (configurationError) throw new Error(configurationError);
  if (!supabase) throw new Error('Connect Supabase before using a real account.');
  return supabase;
}

// Called by the native deep-link listener after the system browser returns.
export async function handleAuthRedirect(url: string): Promise<void> {
  if (!supabase) return;
  try {
    const parsed = new URL(url);
    const description = parsed.searchParams.get('error_description');
    if (description) throw new Error(description);
    const code = parsed.searchParams.get('code');
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw userError(error);
    }
  } finally {
    await closeAuthBrowser();
  }
}

async function currentUserId(): Promise<string> {
  const { data, error } = await client().auth.getSession();
  if (error) throw userError(error);
  if (!data.session?.user) throw new Error('Sign in to continue.');
  return data.session.user.id;
}

async function rpc(name: string, parameters: Record<string, unknown>): Promise<void> {
  await currentUserId();
  const { error } = await client().rpc(name, parameters);
  if (error) throw userError(error);
}

function hangoutParameters(input: CreateHangoutInput): Record<string, unknown> {
  return { p_title: input.title.trim(), p_description: input.description.trim(), p_location: input.location.trim(),
    p_latitude: input.latitude, p_longitude: input.longitude, p_starts_at: input.startsAt, p_capacity: input.capacity, p_visibility: input.visibility, p_category: input.category };
}

const liveApi: HangoutApi = {
  async load(): Promise<AppData> {
    const db = client();
    const { data: sessionData, error: sessionError } = await db.auth.getSession();
    if (sessionError) throw userError(sessionError);
    const user = sessionData.session?.user;
    if (!user) return { profile: null, hangouts: [], people: [], friendships: [] };
    const [profileResult, eventsResult, peopleResult, friendshipsResult] = await Promise.all([
      db.from('profiles').select(profileColumns).eq('id', user.id).maybeSingle(),
      db.from('hangout_details').select('*').order('starts_at', { ascending: true }).limit(100),
      db.from('profiles').select(profileColumns).neq('id', user.id).order('created_at', { ascending: false }).limit(40),
      db.from('friendships').select('id,requester_id,addressee_id,status').or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`),
    ]);
    for (const result of [profileResult, eventsResult, peopleResult, friendshipsResult]) if (result.error) throw userError(result.error);
    if (!profileResult.data) throw new Error('Your account profile is missing. Check that the Hangout database migration is installed.');
    const profile = profileFromRow(profileResult.data);
    const people = (peopleResult.data ?? []).map(profileFromRow);
    const friendRows = (friendshipsResult.data ?? []) as Row[];
    const otherIds = [...new Set(friendRows.map(row => String(row.requester_id === user.id ? row.addressee_id : row.requester_id)))];
    const profileById = new Map(people.map(person => [person.id, person]));
    const missing = otherIds.filter(id => !profileById.has(id));
    if (missing.length) {
      const result = await db.from('profiles').select(profileColumns).in('id', missing);
      if (result.error) throw userError(result.error);
      (result.data ?? []).forEach(row => { const person = profileFromRow(row); profileById.set(person.id, person); });
    }
    const friendships: Friendship[] = friendRows.flatMap(row => {
      const other = profileById.get(String(row.requester_id === user.id ? row.addressee_id : row.requester_id));
      return other ? [{ id: String(row.id), requesterId: String(row.requester_id), addresseeId: String(row.addressee_id),
        status: row.status as Friendship['status'], other }] : [];
    });
    return { profile, hangouts: (eventsResult.data ?? []).map(hangoutFromRow), people, friendships };
  },
  async createHangout(input) { await rpc('create_hangout', hangoutParameters(input)); },
  async updateHangout(id, input) { await rpc('update_hangout', { p_hangout_id: id, ...hangoutParameters(input) }); },
  async joinHangout(id) { await rpc('join_hangout', { p_hangout_id: id }); },
  async leaveHangout(id) { await rpc('leave_hangout', { p_hangout_id: id }); },
  async visitHangout(id) { await rpc('visit_hangout', { p_hangout_id: id }); },
  async cancelHangout(id) { await rpc('cancel_hangout', { p_hangout_id: id }); },
  async requestFriendship(profileId) { await rpc('request_friendship', { p_addressee_id: profileId }); },
  async respondToFriendship(id, accept) { await rpc('respond_to_friendship', { p_friendship_id: id, p_accept: accept }); },
  async removeFriendship(id) { await rpc('remove_friendship', { p_friendship_id: id }); },
  async updateProfile(input) {
    const id = await currentUserId();
    const { error } = await client().from('profiles').update({ display_name: input.displayName.trim(), username: input.username?.trim().toLowerCase() || null,
      bio: input.bio.trim(), city: input.city.trim(), ...(input.avatarStyle ? { avatar_style: input.avatarStyle } : {}) }).eq('id', id);
    if (error) throw userError(error);
  },
  async signIn(email, password) {
    const { error } = await client().auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw userError(error);
  },
  async signInWithOAuth(provider) {
    const { data, error } = await client().auth.signInWithOAuth({
      provider,
      options: { redirectTo: getAuthRedirectUrl(), skipBrowserRedirect: true },
    });
    if (error) throw userError(error);
    if (data.url) await openAuthUrl(data.url);
  },
  async signUp(displayName, email, password) {
    const { data, error } = await client().auth.signUp({ email: email.trim(), password,
      options: { data: { display_name: displayName.trim() }, emailRedirectTo: getAuthRedirectUrl() } });
    if (error) throw userError(error);
    return { needsEmailConfirmation: !data.session };
  },
  async signOut() {
    const { error } = await client().auth.signOut();
    if (error) throw userError(error);
  },
  async resetPassword(email) {
    const { error } = await client().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: getAuthRedirectUrl(),
    });
    if (error) throw userError(error);
  },
  async updatePassword(password) {
    const { error } = await client().auth.updateUser({ password });
    if (error) throw userError(error);
    setPasswordRecovery(false);
  },
  async resumeDemo() { throw new Error('This app is connected to Supabase. Sign in with your account to continue.'); },
};

export const api: HangoutApi = isDemoMode ? createDemoApi() : liveApi;
