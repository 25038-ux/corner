import { useEffect, useState, type FormEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { api, isDemoMode } from '../data/client';
import type { CreateHangoutInput, Hangout, Profile } from '../data/types';
import { measures } from '../design/tokens';
import { AvatarPicker } from './Avatar';

export type Action = (action: () => Promise<unknown>, message: string, close?: boolean | (() => boolean)) => Promise<boolean>;
export type Spot = { latitude: number; longitude: number };

const categories = [
  { id: 'coffee', label: 'Coffee' }, { id: 'food', label: 'Food' }, { id: 'outdoors', label: 'Outdoors' },
  { id: 'sports', label: 'Sports' }, { id: 'games', label: 'Games' }, { id: 'culture', label: 'Culture' },
];
const localDateTime = (date = new Date()) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export function CreateForm({ busy, spot, initial, onSubmit }: { busy: boolean; spot: Spot; initial?: Hangout; onSubmit: (input: CreateHangoutInput) => Promise<boolean> }) {
  const editing = Boolean(initial);
  const maxCapacity = Math.max(30, initial?.capacity ?? 30);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const input: CreateHangoutInput = {
      title: String(f.get('title')).trim(), description: String(f.get('description')).trim(),
      location: String(f.get('location')).trim(), latitude: spot.latitude, longitude: spot.longitude,
      startsAt: new Date(String(f.get('startsAt'))).toISOString(), capacity: Number(f.get('capacity')),
      category: f.get('category') as CreateHangoutInput['category'], visibility: f.get('visibility') as CreateHangoutInput['visibility'],
    };
    void onSubmit(input);
  };
  return <form className="form" style={{ maxWidth: measures.body }} onSubmit={submit}><p>{editing ? 'Change the details. Everyone joining sees the update.' : 'A simple plan is a good plan. Give people the details.'}</p>
    <label className="field"><span>What’s the plan?</span><input name="title" required minLength={3} maxLength={80} defaultValue={initial?.title} placeholder="Coffee and a little catch-up" /></label>
    <div className="form-row"><label className="field"><span>Interest</span><span className="select-wrap"><select name="category" defaultValue={initial?.category ?? 'coffee'}>{categories.map(c => <option value={c.id} key={c.id}>{c.label}</option>)}<option value="other">Something else</option></select><ChevronDown /></span></label><label className="field"><span>Who can join?</span><span className="select-wrap"><select name="visibility" defaultValue={initial?.visibility ?? 'public'}><option value="public">Friends + new faces</option><option value="friends">Friends only</option></select><ChevronDown /></span></label></div>
    <label className="field"><span>Where?</span><input name="location" required minLength={2} maxLength={160} defaultValue={initial?.location} placeholder="A café, park, or public venue" /></label>
    <p className="form-help">Chosen spot: {spot.latitude.toFixed(5)}, {spot.longitude.toFixed(5)}</p>
    <div className="form-row"><label className="field"><span>When?</span><input type="datetime-local" name="startsAt" required defaultValue={initial ? localDateTime(new Date(initial.startsAt)) : undefined} min={localDateTime()} /></label><label className="field"><span>Group size, including you</span><input type="number" name="capacity" min={Math.max(2, initial?.participantCount ?? 2)} max={maxCapacity} defaultValue={initial?.capacity ?? 6} required /></label></div>
    <label className="field"><span>A little more about it</span><textarea name="description" maxLength={280} defaultValue={initial?.description} placeholder="What should people know or bring?" /></label>
    <p className="form-help">{editing ? 'The new details replace the current plan. Canceled plans cannot be edited.' : 'Use a public meeting spot. You can cancel your plan anytime.'}</p><button className="button accent wide" disabled={busy} type="submit">{busy ? (editing ? 'Saving the plan…' : 'Making the plan…') : editing ? 'Save the plan' : 'Let’s make it happen'}</button>
  </form>;
}

type AuthMode = 'signin' | 'signup' | 'reset' | 'update';

export function AuthForm({ busy, onAction, recovery }: { busy: boolean; onAction: Action; recovery: boolean }) {
  const [mode, setMode] = useState<AuthMode>(recovery ? 'update' : 'signin');
  const [sent, setSent] = useState<'signup' | 'reset' | null>(null);
  const [formError, setFormError] = useState('');
  useEffect(() => { if (recovery) { setMode('update'); setSent(null); } }, [recovery]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setFormError('');
    const f = new FormData(e.currentTarget); const email = String(f.get('email')); const password = String(f.get('password'));
    if (mode === 'reset') {
      if (await onAction(() => api.resetPassword(email), 'Check your email for a password reset link.')) setSent('reset');
      return;
    }
    if (mode === 'update') {
      if (password !== String(f.get('confirm'))) { setFormError('The passwords do not match.'); return; }
      await onAction(() => api.updatePassword(password), 'Your password is updated. You’re signed in.', true);
      return;
    }
    if (mode === 'signup') {
      let needsConfirmation = true;
      const ok = await onAction(async () => { const result = await api.signUp(String(f.get('name')), email, password); needsConfirmation = result.needsEmailConfirmation; return result; }, 'Your account is ready. Check your email if confirmation is required.', () => !needsConfirmation);
      if (ok && needsConfirmation) setSent('signup');
    } else await onAction(() => api.signIn(email, password), 'Welcome back. Let’s make a plan.', true);
  };
  if (isDemoMode) return <div className="form"><p>This preview uses sample plans on this device. Explore, join, or host a hangout to try it out.</p><button className="button accent" disabled={busy} onClick={() => void onAction(() => api.resumeDemo(), 'Welcome to the preview.', true)}>Explore the preview</button></div>;
  const passwordAutoComplete = mode === 'signin' ? 'current-password' : 'new-password';
  return <><form className="form" onSubmit={submit}><p>{mode === 'signup' ? 'A few details, and you’re in.' : mode === 'reset' ? 'We’ll email you a secure reset link.' : mode === 'update' ? 'Choose a new password for your account.' : 'Your next good plan is waiting.'}</p>
    {mode === 'signup' && <label className="field"><span>Your name</span><input name="name" required autoComplete="name" maxLength={60} /></label>}
    {mode !== 'update' && <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>}
    {mode !== 'reset' && <label className="field"><span>{mode === 'update' ? 'New password' : 'Password'}</span><input name="password" type="password" required minLength={8} autoComplete={passwordAutoComplete} /></label>}
    {mode === 'update' && <label className="field"><span>Confirm new password</span><input name="confirm" type="password" required minLength={8} autoComplete="new-password" /></label>}
    {sent === 'signup' && <p role="status">Check your inbox to confirm your email, then sign in.</p>}
    {sent === 'reset' && <p role="status">If that email has an account, a reset link is on its way.</p>}
    {formError && <p className="form-error" role="alert">{formError}</p>}
    <button className="button accent" disabled={busy}>{busy ? 'One moment…' : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : mode === 'update' ? 'Update password' : 'Sign in'}</button></form>
    <div className="auth-toggle">{mode === 'signin' && <><button className="text-button" type="button" onClick={() => { setMode('reset'); setSent(null); }}>Forgot your password?</button><button className="text-button" type="button" onClick={() => setMode('signup')}>New around here? Create an account</button></>}{mode === 'signup' && <button className="text-button" type="button" onClick={() => setMode('signin')}>Already here? Sign in</button>}{mode === 'reset' && <button className="text-button" type="button" onClick={() => { setMode('signin'); setSent(null); }}>Back to sign in</button>}</div></>;
}

export function ProfileForm({ profile, busy, onAction }: { profile: Profile; busy: boolean; onAction: Action }) {
  const [avatarStyle, setAvatarStyle] = useState<Profile['avatarStyle']>(profile.avatarStyle);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget); const username = String(f.get('username')).trim();
    void onAction(() => api.updateProfile({ displayName: String(f.get('name')).trim(), username: username || null, bio: String(f.get('bio')).trim(), city: String(f.get('city')).trim(), avatarStyle }), 'Your profile is updated.', true);
  };
  return <form className="form" onSubmit={submit}><label className="field"><span>Your avatar</span><AvatarPicker value={avatarStyle} onChange={style => setAvatarStyle(style as Profile['avatarStyle'])} /></label><label className="field"><span>Your name</span><input name="name" required defaultValue={profile.displayName} maxLength={60} /></label><label className="field"><span>Username</span><input name="username" minLength={3} maxLength={24} pattern="[a-z0-9_]+" defaultValue={profile.username ?? ''} /><span className="form-help">Optional. Lowercase letters, numbers, and underscores.</span></label><label className="field"><span>Your city</span><input name="city" maxLength={80} defaultValue={profile.city} /></label><label className="field"><span>A little about you</span><textarea name="bio" maxLength={280} defaultValue={profile.bio} placeholder="Always up for…" /></label><button className="button accent" disabled={busy}>Save profile</button><button type="button" className="text-button" disabled={busy} onClick={() => void onAction(() => api.signOut(), 'You’re signed out.', true)}>{isDemoMode ? 'Leave preview session' : 'Sign out'}</button></form>;
}
