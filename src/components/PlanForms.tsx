import { useEffect, useState, type FormEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { api, isDemoMode } from '../data/client';
import type { CreateHangoutInput, Hangout, Profile } from '../data/types';
import { measures } from '../design/tokens';
import { AvatarPicker } from './Avatar';

export type Action = (action: () => Promise<unknown>, message: string, close?: boolean | (() => boolean)) => Promise<boolean>;
export type Spot = { latitude: number; longitude: number };

const categories = ['coffee', 'food', 'outdoors', 'sports', 'games', 'culture'] as const;
const localDateTime = (date = new Date()) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export function CreateForm({ busy, spot, initial, onSubmit }: { busy: boolean; spot: Spot; initial?: Hangout; onSubmit: (input: CreateHangoutInput) => Promise<boolean> }) {
  const { t } = useTranslation();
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
  return <form className="form" style={{ maxWidth: measures.body }} onSubmit={submit}><p>{editing ? t('form.introEdit') : t('form.introCreate')}</p>
    <label className="field"><span>{t('form.planTitle')}</span><input name="title" required minLength={3} maxLength={80} defaultValue={initial?.title} placeholder={t('form.planPlaceholder')} /></label>
    <div className="form-row"><label className="field"><span>{t('form.interest')}</span><span className="select-wrap"><select name="category" defaultValue={initial?.category ?? 'coffee'}>{categories.map(c => <option value={c} key={c}>{t(`categories.${c}`)}</option>)}<option value="other">{t('categories.other')}</option></select><ChevronDown /></span></label><label className="field"><span>{t('form.audience')}</span><span className="select-wrap"><select name="visibility" defaultValue={initial?.visibility ?? 'public'}><option value="public">{t('form.public')}</option><option value="friends">{t('form.friends')}</option></select><ChevronDown /></span></label></div>
    <label className="field"><span>{t('form.where')}</span><input name="location" required minLength={2} maxLength={160} defaultValue={initial?.location} placeholder={t('form.wherePlaceholder')} /></label>
    <p className="form-help">{t('form.spot', { lat: spot.latitude.toFixed(5), lng: spot.longitude.toFixed(5) })}</p>
    <div className="form-row"><label className="field"><span>{t('form.when')}</span><input type="datetime-local" name="startsAt" required defaultValue={initial ? localDateTime(new Date(initial.startsAt)) : undefined} min={localDateTime()} /></label><label className="field"><span>{t('form.capacity')}</span><input type="number" name="capacity" min={Math.max(2, initial?.participantCount ?? 2)} max={maxCapacity} defaultValue={initial?.capacity ?? 6} required /></label></div>
    <label className="field"><span>{t('form.about')}</span><textarea name="description" maxLength={280} defaultValue={initial?.description} placeholder={t('form.aboutPlaceholder')} /></label>
    <p className="form-help">{editing ? t('form.helpEdit') : t('form.helpCreate')}</p><button className="button accent wide" disabled={busy} type="submit">{busy ? (editing ? t('form.saving') : t('form.making')) : editing ? t('form.save') : t('form.create')}</button>
  </form>;
}

type AuthMode = 'signin' | 'signup' | 'reset' | 'update';

export function AuthForm({ busy, onAction, recovery }: { busy: boolean; onAction: Action; recovery: boolean }) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<AuthMode>(recovery ? 'update' : 'signin');
  const [sent, setSent] = useState<'signup' | 'reset' | null>(null);
  const [formError, setFormError] = useState('');
  useEffect(() => { if (recovery) { setMode('update'); setSent(null); } }, [recovery]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setFormError('');
    const f = new FormData(e.currentTarget); const email = String(f.get('email')); const password = String(f.get('password'));
    if (mode === 'reset') {
      if (await onAction(() => api.resetPassword(email), t('auth.resetSent'))) setSent('reset');
      return;
    }
    if (mode === 'update') {
      if (password !== String(f.get('confirm'))) { setFormError(t('auth.noMatch')); return; }
      await onAction(() => api.updatePassword(password), t('auth.passwordUpdated'), true);
      return;
    }
    if (mode === 'signup') {
      let needsConfirmation = true;
      const ok = await onAction(async () => { const result = await api.signUp(String(f.get('name')), email, password); needsConfirmation = result.needsEmailConfirmation; return result; }, t('auth.accountReady'), () => !needsConfirmation);
      if (ok && needsConfirmation) setSent('signup');
    } else await onAction(() => api.signIn(email, password), t('auth.welcomeBack'), true);
  };
  if (isDemoMode) return <div className="form"><p>{t('auth.previewTitle')}</p><button className="button accent" disabled={busy} onClick={() => void onAction(() => api.resumeDemo(), t('auth.previewWelcome'), true)}>{t('auth.explorePreview')}</button></div>;
  const passwordAutoComplete = mode === 'signin' ? 'current-password' : 'new-password';
  const oauth = mode === 'signin' || mode === 'signup';
  return <>{oauth && <div className="auth-oauth"><button className="button secondary wide" type="button" disabled={busy} onClick={() => void onAction(() => api.signInWithOAuth('google'), t('auth.redirecting'))}>{t('auth.google')}</button><button className="button secondary wide" type="button" disabled={busy} onClick={() => void onAction(() => api.signInWithOAuth('apple'), t('auth.redirecting'))}>{t('auth.apple')}</button><div className="auth-divider"><span>{t('auth.or')}</span></div></div>}
    <form className="form" onSubmit={submit}><p>{mode === 'signup' ? t('auth.signUpTitle') : mode === 'reset' ? t('auth.resetTitle') : mode === 'update' ? t('auth.updateTitle') : t('auth.signInTitle')}</p>
      {mode === 'signup' && <label className="field"><span>{t('auth.name')}</span><input name="name" required autoComplete="name" maxLength={60} /></label>}
      {mode !== 'update' && <label className="field"><span>{t('auth.email')}</span><input name="email" type="email" required autoComplete="email" /></label>}
      {mode !== 'reset' && <label className="field"><span>{mode === 'update' ? t('auth.newPassword') : t('auth.password')}</span><input name="password" type="password" required minLength={8} autoComplete={passwordAutoComplete} /></label>}
      {mode === 'update' && <label className="field"><span>{t('auth.confirmPassword')}</span><input name="confirm" type="password" required minLength={8} autoComplete="new-password" /></label>}
      {sent === 'signup' && <p role="status">{t('auth.checkEmail')}</p>}
      {sent === 'reset' && <p role="status">{t('auth.checkReset')}</p>}
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <button className="button accent" disabled={busy}>{busy ? t('auth.oneMoment') : mode === 'signup' ? t('auth.signup') : mode === 'reset' ? t('auth.reset') : mode === 'update' ? t('auth.update') : t('auth.signin')}</button></form>
    <div className="auth-toggle">{mode === 'signin' && <><button className="text-button" type="button" onClick={() => { setMode('reset'); setSent(null); }}>{t('auth.forgot')}</button><button className="text-button" type="button" onClick={() => setMode('signup')}>{t('auth.newHere')}</button></>}{mode === 'signup' && <button className="text-button" type="button" onClick={() => setMode('signin')}>{t('auth.already')}</button>}{mode === 'reset' && <button className="text-button" type="button" onClick={() => { setMode('signin'); setSent(null); }}>{t('auth.back')}</button>}</div></>;
}

export function ProfileForm({ profile, busy, onAction }: { profile: Profile; busy: boolean; onAction: Action }) {
  const { t } = useTranslation();
  const [avatarStyle, setAvatarStyle] = useState<Profile['avatarStyle']>(profile.avatarStyle);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget); const username = String(f.get('username')).trim();
    void onAction(() => api.updateProfile({ displayName: String(f.get('name')).trim(), username: username || null, bio: String(f.get('bio')).trim(), city: String(f.get('city')).trim(), avatarStyle }), t('profile.updated'), true);
  };
  return <form className="form" onSubmit={submit}><label className="field"><span>{t('profile.avatar')}</span><AvatarPicker value={avatarStyle} onChange={style => setAvatarStyle(style as Profile['avatarStyle'])} /></label><label className="field"><span>{t('profile.name')}</span><input name="name" required defaultValue={profile.displayName} maxLength={60} /></label><label className="field"><span>{t('profile.username')}</span><input name="username" minLength={3} maxLength={24} pattern="[a-z0-9_]+" defaultValue={profile.username ?? ''} /><span className="form-help">{t('profile.usernameHelp')}</span></label><label className="field"><span>{t('profile.city')}</span><input name="city" maxLength={80} defaultValue={profile.city} /></label><label className="field"><span>{t('profile.bio')}</span><textarea name="bio" maxLength={280} defaultValue={profile.bio} placeholder={t('profile.bioPlaceholder')} /></label><button className="button accent" disabled={busy}>{t('profile.save')}</button><button type="button" className="text-button" disabled={busy} onClick={() => void onAction(() => api.signOut(), t('profile.signedOut'), true)}>{isDemoMode ? t('profile.leavePreview') : t('profile.signOut')}</button></form>;
}
