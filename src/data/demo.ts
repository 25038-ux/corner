import type { AppData, CreateHangoutInput, Hangout, HangoutApi, Profile, UpdateProfileInput } from './types';

const storageKey = 'hangout.preview.v2';
const selfId = 'preview-you';
const categories = new Set(['coffee', 'food', 'games', 'outdoors', 'sports', 'culture', 'other']);

interface PreviewState extends AppData {
  version: 2;
  previewProfile: Profile;
}

function futureDate(days: number, hours: number): string {
  const date = new Date();
  if (days === 0) date.setTime(date.getTime() + hours * 60 * 60 * 1000);
  else {
    date.setDate(date.getDate() + days);
    date.setHours(hours, 0, 0, 0);
  }
  return date.toISOString();
}

function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `preview-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function initialState(): PreviewState {
  const previewProfile: Profile = { id: selfId, displayName: 'You', username: 'you', bio: 'Here for good plans and new people.', avatarUrl: null, avatarStyle: 'sunny', city: 'Lisbon' };
  const people: Profile[] = [
    { id: 'preview-maya', displayName: 'Maya', username: 'maya', bio: 'Coffee walks and spontaneous plans.', avatarUrl: null, avatarStyle: 'chill', city: 'Lisbon' },
    { id: 'preview-adam', displayName: 'Adam', username: 'adam', bio: 'One more game? Always.', avatarUrl: null, avatarStyle: 'bold', city: 'Lisbon' },
    { id: 'preview-noor', displayName: 'Noor', username: 'noor', bio: 'Fresh air and new conversations.', avatarUrl: null, avatarStyle: 'spark', city: 'Lisbon' },
    { id: 'preview-sami', displayName: 'Sami', username: 'sami', bio: 'Finding the best food spots.', avatarUrl: null, avatarStyle: 'sunny', city: 'Lisbon' },
    { id: 'preview-leila', displayName: 'Leila', username: 'leila', bio: 'Board games without the rule arguments.', avatarUrl: null, avatarStyle: 'chill', city: 'Lisbon' },
  ];
  const make = (id: string, person: Profile, title: string, description: string, location: string, latitude: number, longitude: number, category: Hangout['category'], days: number, hours: number, capacity: number, count: number, joined = false, visibility: Hangout['visibility'] = 'public', visitCount = 0): Hangout => ({
    id, hostId: person.id, hostName: person.displayName, hostAvatarUrl: null, title, description, location,
    latitude, longitude,
    startsAt: futureDate(days, hours), capacity, visibility, category, status: 'active', participantCount: count,
    spotsRemaining: capacity - count, isJoined: joined, isHost: person.id === selfId, visitCount, isVisited: false,
  });
  return {
    version: 2, previewProfile, profile: previewProfile, people,
    hangouts: [
      make('preview-coffee', people[0], 'Coffee, no agenda', 'Demo plan: a good coffee and a proper catch-up. Come solo or bring a friend.', 'A Brasileira, Chiado', 38.7107, -9.1396, 'coffee', 0, 3, 6, 3, false, 'public', 3),
      make('preview-hoops', people[1], 'A few friendly hoops', 'Demo plan: a relaxed pickup game. All skill levels welcome — bring water.', 'Parque Eduardo VII', 38.7272, -9.1525, 'sports', 1, 17, 10, 7, false, 'public', 5),
      make('preview-walk', people[2], 'Golden-hour walk', 'Demo plan: an easy walk along the water and a chance to meet a few new faces.', 'Praça do Comércio', 38.7075, -9.1364, 'outdoors', 2, 17, 8, 4, true, 'public', 2),
      make('preview-games', people[4], 'Game night, good company', 'Demo plan: quick games, shared snacks, and no experience necessary.', 'Time Out Market Lisboa', 38.7076, -9.1457, 'games', 2, 19, 6, 4, false, 'friends', 1),
      make('preview-picnic', previewProfile, 'Bring-a-snack picnic', 'Demo plan: a low-key afternoon outdoors. Bring a snack to share and something to sit on.', 'Jardim da Estrela', 38.7145, -9.1602, 'food', 3, 14, 8, 3, true, 'public', 2),
      make('preview-art', people[3], 'A little art, a little chat', 'Demo plan: take a slow look around a local exhibition, then talk about our favorites.', 'Museu Nacional de Arte Antiga', 38.7041, -9.1604, 'culture', 4, 15, 5, 2, false, 'public', 1),
    ],
    friendships: [
      { id: 'preview-friend-maya', requesterId: selfId, addresseeId: people[0].id, status: 'accepted', other: people[0] },
      { id: 'preview-friend-leila', requesterId: people[4].id, addresseeId: selfId, status: 'accepted', other: people[4] },
      { id: 'preview-request-noor', requesterId: people[2].id, addresseeId: selfId, status: 'pending', other: people[2] },
    ],
  };
}

let state: PreviewState | null = null;

function read(): PreviewState {
  if (state) return state;
  try {
    const saved = globalThis.localStorage?.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved) as PreviewState;
      if (parsed.version === 2 && parsed.previewProfile?.id === selfId && Array.isArray(parsed.hangouts) && Array.isArray(parsed.people) && Array.isArray(parsed.friendships)) {
        state = parsed;
        return state;
      }
    }
  } catch { /* Storage can be unavailable in private browsing; keep an in-memory preview. */ }
  state = initialState();
  return state;
}

function clone<T>(value: T): T { return JSON.parse(JSON.stringify(value)) as T; }

function requireProfile(): Profile {
  const profile = read().profile;
  if (!profile) throw new Error('Continue the preview before changing a plan.');
  return profile;
}

function findHangout(id: string): Hangout {
  const hangout = read().hangouts.find(item => item.id === id);
  if (!hangout) throw new Error('This hangout is no longer available.');
  return hangout;
}

function validateInput(input: CreateHangoutInput): void {
  if (input.title.trim().length < 3 || input.title.trim().length > 100) throw new Error('Give your hangout a title between 3 and 100 characters.');
  if (!input.location.trim() || input.location.trim().length > 160) throw new Error('Add a meeting place of up to 160 characters.');
  if (!Number.isFinite(input.latitude) || input.latitude < -90 || input.latitude > 90 || !Number.isFinite(input.longitude) || input.longitude < -180 || input.longitude > 180) throw new Error('Choose a valid map location.');
  if (input.description.trim().length > 2000) throw new Error('Keep the description under 2,000 characters.');
  if (!Number.isInteger(input.capacity) || input.capacity < 2 || input.capacity > 100) throw new Error('Choose between 2 and 100 spots, including you.');
  if (!Number.isFinite(Date.parse(input.startsAt)) || Date.parse(input.startsAt) <= Date.now()) throw new Error('Choose a date and time in the future.');
  if (!categories.has(input.category) || !['public', 'friends'].includes(input.visibility)) throw new Error('Choose a valid category and audience.');
}

function friendOf(id: string): boolean {
  return read().friendships.some(friend => friend.other.id === id && friend.status === 'accepted');
}

export function resetPreviewCache(): void { state = null; }

export function createDemoApi(): HangoutApi {
  const save = () => {
    try { globalThis.localStorage?.setItem(storageKey, JSON.stringify(read())); } catch { /* The preview still works for this visit. */ }
  };
  return {
    async load() {
      const current = read();
      return clone({ profile: current.profile, people: current.people,
        hangouts: current.hangouts.filter(item => item.visibility === 'public' || item.isHost || item.isJoined || friendOf(item.hostId)),
        friendships: current.friendships });
    },
    async createHangout(input) {
      const profile = requireProfile();
      validateInput(input);
      read().hangouts.push({ ...input, title: input.title.trim(), description: input.description.trim(), location: input.location.trim(),
        id: newId(), hostId: profile.id, hostName: profile.displayName, hostAvatarUrl: profile.avatarUrl,
        status: 'active', participantCount: 1, spotsRemaining: input.capacity - 1, isJoined: true, isHost: true, visitCount: 0, isVisited: false });
      save();
    },
    async updateHangout(id, input) {
      requireProfile();
      validateInput(input);
      const hangout = findHangout(id);
      if (!hangout.isHost) throw new Error('Only the host can edit this hangout.');
      if (hangout.status === 'canceled') throw new Error('This hangout has been canceled.');
      if (input.capacity < hangout.participantCount) throw new Error('The number of spots cannot be smaller than the current group.');
      Object.assign(hangout, input, { title: input.title.trim(), description: input.description.trim(), location: input.location.trim(), spotsRemaining: input.capacity - hangout.participantCount });
      save();
    },
    async joinHangout(id) {
      requireProfile();
      const hangout = findHangout(id);
      if (hangout.isJoined) return;
      if (hangout.status !== 'active') throw new Error('This hangout has been canceled.');
      if (Date.parse(hangout.startsAt) <= Date.now()) throw new Error('This hangout has already started.');
      if (hangout.visibility === 'friends' && !friendOf(hangout.hostId)) throw new Error('This plan is for the host’s friends.');
      if (hangout.spotsRemaining < 1) throw new Error('This hangout is full. Try another plan.');
      hangout.isJoined = true; hangout.participantCount += 1; hangout.spotsRemaining -= 1; save();
    },
    async leaveHangout(id) {
      requireProfile();
      const hangout = findHangout(id);
      if (hangout.isHost) throw new Error('As the host, cancel this hangout instead of leaving it.');
      if (!hangout.isJoined) return;
      hangout.isJoined = false; hangout.participantCount -= 1; hangout.spotsRemaining += 1; save();
    },
    async visitHangout(id) {
      const hangout = findHangout(id);
      requireProfile();
      if (!hangout.isJoined && !hangout.isHost) throw new Error('Join this hangout before checking in.');
      if (hangout.isVisited) return;
      hangout.isVisited = true; hangout.visitCount += 1;
      save();
    },
    async cancelHangout(id) {
      requireProfile();
      const hangout = findHangout(id);
      if (!hangout.isHost) throw new Error('Only the host can cancel this hangout.');
      hangout.status = 'canceled'; save();
    },
    async requestFriendship(profileId) {
      const profile = requireProfile();
      const other = read().people.find(person => person.id === profileId);
      if (!other || other.id === profile.id) throw new Error('Choose another person to add.');
      if (read().friendships.some(friend => friend.other.id === profileId)) throw new Error('You already have a friendship or request with this person.');
      read().friendships.push({ id: newId(), requesterId: profile.id, addresseeId: other.id, status: 'pending', other }); save();
    },
    async respondToFriendship(id, accept) {
      const profile = requireProfile();
      const friendship = read().friendships.find(friend => friend.id === id);
      if (!friendship || friendship.status !== 'pending' || friendship.addresseeId !== profile.id) throw new Error('This request is no longer available.');
      if (accept) friendship.status = 'accepted';
      else read().friendships = read().friendships.filter(friend => friend.id !== id);
      save();
    },
    async removeFriendship(id) {
      requireProfile(); read().friendships = read().friendships.filter(friend => friend.id !== id); save();
    },
    async updateProfile(input: UpdateProfileInput) {
      const profile = requireProfile();
      if (!input.displayName.trim() || input.displayName.trim().length > 60) throw new Error('Use a display name of up to 60 characters.');
      if (input.bio.length > 280) throw new Error('Keep your bio under 280 characters.');
      if (input.city.trim().length > 80) throw new Error('Use a city name of up to 80 characters.');
      if (input.avatarStyle && !['sunny', 'chill', 'spark', 'bold'].includes(input.avatarStyle)) throw new Error('Choose a valid avatar style.');
      if (input.username?.trim() && !/^[a-z0-9_]{3,24}$/.test(input.username.trim().toLowerCase())) throw new Error('Use 3–24 lowercase letters, numbers, or underscores for your username.');
      Object.assign(profile, { displayName: input.displayName.trim(), username: input.username?.trim().toLowerCase() || null, bio: input.bio.trim(), city: input.city.trim(), ...(input.avatarStyle ? { avatarStyle: input.avatarStyle } : {}) });
      read().previewProfile = profile;
      read().hangouts.forEach(hangout => { if (hangout.hostId === profile.id) hangout.hostName = profile.displayName; }); save();
    },
    async signIn() { throw new Error('This preview uses sample data. Connect Supabase to sign in to a real account.'); },
    async signInWithOAuth() { throw new Error('This preview uses sample data. Connect Supabase to sign in with Google or Apple.'); },
    async signUp() { throw new Error('This preview uses sample data. Connect Supabase to create a real account.'); },
    async signOut() { read().profile = null; save(); },
    async resetPassword() { throw new Error('Connect Supabase to reset a real account password.'); },
    async updatePassword() { throw new Error('Connect Supabase to change a real account password.'); },
    async resumeDemo() { read().profile = read().previewProfile; save(); },
  };
}
