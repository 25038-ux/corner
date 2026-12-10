export type HangoutCategory = 'coffee' | 'food' | 'games' | 'outdoors' | 'sports' | 'culture' | 'other';
export type HangoutVisibility = 'public' | 'friends';

export interface Profile {
  id: string;
  displayName: string;
  username: string | null;
  bio: string;
  avatarUrl: string | null;
  avatarStyle: 'sunny' | 'chill' | 'spark' | 'bold';
  city: string;
}

export interface Hangout {
  id: string;
  hostId: string;
  hostName: string;
  hostAvatarUrl: string | null;
  title: string;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  startsAt: string;
  capacity: number;
  visibility: HangoutVisibility;
  category: HangoutCategory;
  status: 'active' | 'canceled';
  participantCount: number;
  spotsRemaining: number;
  isJoined: boolean;
  isHost: boolean;
  visitCount: number;
  isVisited: boolean;
}

export interface Friendship {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: 'pending' | 'accepted';
  other: Profile;
}

export interface AppData {
  profile: Profile | null;
  hangouts: Hangout[];
  people: Profile[];
  friendships: Friendship[];
}

export interface CreateHangoutInput {
  title: string;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  startsAt: string;
  capacity: number;
  visibility: HangoutVisibility;
  category: HangoutCategory;
}

export interface UpdateProfileInput {
  displayName: string;
  username?: string | null;
  bio: string;
  city: string;
  avatarStyle?: Profile['avatarStyle'];
}

export interface HangoutApi {
  load(): Promise<AppData>;
  createHangout(input: CreateHangoutInput): Promise<void>;
  updateHangout(id: string, input: CreateHangoutInput): Promise<void>;
  joinHangout(id: string): Promise<void>;
  leaveHangout(id: string): Promise<void>;
  visitHangout(id: string): Promise<void>;
  cancelHangout(id: string): Promise<void>;
  requestFriendship(profileId: string): Promise<void>;
  respondToFriendship(id: string, accept: boolean): Promise<void>;
  removeFriendship(id: string): Promise<void>;
  updateProfile(input: UpdateProfileInput): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signInWithOAuth(provider: 'google' | 'apple'): Promise<void>;
  signUp(displayName: string, email: string, password: string): Promise<{ needsEmailConfirmation: boolean }>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  resumeDemo(): Promise<void>;
}
