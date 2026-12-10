import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CalendarDays, Check, Coffee, Compass, Flame, Gamepad2, Heart, HeartHandshake, Map, MapPin, Plus, Search, Sparkles, Sprout, Users, Utensils, Volleyball, X } from 'lucide-react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { api, configurationError, handleAuthRedirect, isDemoMode, isPasswordRecovery, subscribeToDataChanges, subscribeToPasswordRecovery } from './data/client';
import i18n from './i18n';
import { onAuthDeepLink } from './lib/native';
import type { AppData, Hangout, Profile } from './data/types';
import { tokens as t } from './design/tokens';
import { Avatar } from './components/Avatar';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { AuthForm, CreateForm, ProfileForm, type Action, type Spot } from './components/PlanForms';

const HangoutMap = lazy(() => import('./components/HangoutMap'));
type Page = 'map' | 'browse' | 'plans' | 'friends';
type Modal = { kind: 'create' | 'auth' | 'profile' } | { kind: 'event' | 'edit'; id: string };
const categories: { id: Hangout['category'] | 'all'; labelKey: string; icon: typeof Coffee }[] = [
  { id: 'all', labelKey: 'categories.all', icon: Sparkles }, { id: 'coffee', labelKey: 'categories.coffee', icon: Coffee },
  { id: 'food', labelKey: 'categories.food', icon: Utensils }, { id: 'outdoors', labelKey: 'categories.outdoors', icon: Sprout },
  { id: 'sports', labelKey: 'categories.sports', icon: Volleyball }, { id: 'games', labelKey: 'categories.games', icon: Gamepad2 },
  { id: 'culture', labelKey: 'categories.culture', icon: Compass },
];
const iconFor = (category: string) => categories.find(c => c.id === category)?.icon ?? Sparkles;
const locale = () => i18n.resolvedLanguage ?? 'en';
const dateLabel = (date: string) => new Intl.DateTimeFormat(locale(), { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(date));
const timeLabel = (date: string) => new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(date));
const ease = t.motion.easing.standard.match(/[\d.]+/g)!.map(Number) as [number, number, number, number];

export default function MapApp() {
  const { t: tr } = useTranslation();
  const [data, setData] = useState<AppData | null>(null);
  const [page, setPage] = useState<Page>('map');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [showPublic, setShowPublic] = useState(true);
  const [showHot, setShowHot] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [modal, setModal] = useState<Modal | null>(null);
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const loadVersion = useRef(0);
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();
  const [recovery, setRecovery] = useState(isPasswordRecovery);
  useEffect(() => subscribeToPasswordRecovery(setRecovery), []);
  useEffect(() => { if (recovery) setModal({ kind: 'auth' }); }, [recovery]);
  const reload = useCallback(async () => {
    const version = ++loadVersion.current;
    try { const result = await api.load(); if (version === loadVersion.current) setData(result); return true; }
    catch (error) { if (version === loadVersion.current) setNotice({ text: error instanceof Error ? error.message : 'Could not load plans. Please try again.', error: true }); return false; }
  }, []);
  useEffect(() => { void reload(); return subscribeToDataChanges(() => void reload()); }, [reload]);
  useEffect(() => onAuthDeepLink(url => {
    void handleAuthRedirect(url)
      .then(() => setModal(null))
      .catch(error => setNotice({
        text: error instanceof Error ? error.message : tr('map.noticeLoad'),
        error: true,
      }));
  }), [tr]);
  useEffect(() => () => { if (celebrationTimer.current) clearTimeout(celebrationTimer.current); }, []);
  useEffect(() => { if (modal && !dialog.current?.open) dialog.current?.showModal(); if (!modal && dialog.current?.open) dialog.current?.close(); }, [modal]);
  const perform: Action = async (action, message, close = false) => {
    setBusy(true); setNotice(null);
    try { await action(); const refreshed = await reload(); if (refreshed) setNotice({ text: message }); if (typeof close === 'function' ? close() : close) setModal(null); return true; }
    catch (error) { setNotice({ text: error instanceof Error ? error.message : 'Please try again.', error: true }); return false; }
    finally { setBusy(false); }
  };
  const startPlan = () => {
    if (!data?.profile) { setModal({ kind: 'auth' }); return; }
    setPage('map'); setPicking(true); setSpot(null); setSelectedId(null); setModal(null);
    setNotice({ text: tr('map.noticePick') });
  };
  const pick = useCallback((point: Spot) => { setSpot(point); setPicking(false); setModal({ kind: 'create' }); setNotice(null); }, []);
  const select = useCallback((id: string) => { setSelectedId(id); setPicking(false); setSpot(null); }, []);
  const join = async (event: Hangout) => {
    if (!data?.profile) { setModal({ kind: 'auth' }); return; }
    if (await perform(() => api.joinHangout(event.id), tr('map.noticeJoined'))) {
      setCelebrate(true); if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
      celebrationTimer.current = setTimeout(() => setCelebrate(false), t.motion.duration.entranceSlow + t.motion.duration.entranceSlow);
    }
  };
  const changePage = (next: Page) => { setPage(next); setCategory('all'); setSearch(''); setPicking(false); };
  const now = Date.now();
  const filtered = (data?.hangouts ?? [])
    .filter(h => page === 'plans' ? (h.isJoined || h.isHost) : (h.status === 'active' && Date.parse(h.startsAt) > now))
    .filter(h => (category === 'all' || h.category === category)
      && (page !== 'map' || showPublic || h.visibility !== 'public')
      && `${h.title} ${h.location} ${h.hostName}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => page === 'plans' ? b.startsAt.localeCompare(a.startsAt) : a.startsAt.localeCompare(b.startsAt));
  const selected = filtered.find(h => h.id === selectedId);
  const current = modal?.kind === 'event' ? data?.hangouts.find(h => h.id === modal.id) : null;
  const editing = modal?.kind === 'edit' ? data?.hangouts.find(h => h.id === modal.id) : null;
  const hostFor = (id: string) => id === data?.profile?.id ? data.profile : data?.people.find(p => p.id === id);
  const title = modal?.kind === 'create' ? tr('title.create') : modal?.kind === 'edit' ? tr('title.edit') : modal?.kind === 'auth' ? tr('title.auth') : modal?.kind === 'profile' ? tr('title.profile') : tr('title.event');
  const press = reduce ? undefined : { scale: t.motion.scale.press };
  const transition = { duration: (reduce ? 0 : t.motion.duration.uiDefault) / 1000, ease };
  const navItems = [
    { id: 'map', labelKey: 'nav.map', icon: Map },
    { id: 'browse', labelKey: 'nav.explore', icon: Compass },
    { id: 'friends', labelKey: 'nav.friends', icon: Users },
    { id: 'plans', labelKey: 'nav.plans', icon: CalendarDays },
  ] as const;

  return <div className={clsx('page', 'hangout-app', page === 'map' && 'map-page')}>
    <header className="topbar"><button className="brand" aria-label={tr('nav.home')} onClick={() => changePage('map')}><span className="brand-mark"><HeartHandshake /></span>hangout<span className="brand-period">.</span></button>
      <nav className="nav" aria-label={tr('nav.map')}>{navItems.map(({ id, labelKey, icon: Icon }) => <button key={id} className={clsx('nav-button', page === id && 'active')} aria-current={page === id ? 'page' : undefined} onClick={() => changePage(id)}><Icon /><span>{tr(labelKey)}</span></button>)}</nav>
      <div className="top-actions"><LanguageSwitcher /><motion.button whileTap={press} transition={transition} className="button accent" onClick={startPlan}><Plus /><span className="create-label">{tr('nav.create')}</span><span className="sr-only">{tr('nav.createSr')}</span></motion.button>{data?.profile ? <button className="profile-button" aria-label={tr('nav.profile')} onClick={() => setModal({ kind: 'profile' })}><Avatar style={data.profile.avatarStyle} name={data.profile.displayName} /></button> : <button className="text-button" onClick={() => setModal({ kind: 'auth' })}>{tr('nav.signIn')}</button>}</div>
    </header>
    <nav className="bottom-nav" aria-label={tr('nav.map')}>
      {[{ id: 'map', labelKey: 'nav.map', icon: Map }, { id: 'browse', labelKey: 'nav.explore', icon: Compass }].map(({ id, labelKey, icon: Icon }) => <button key={id} className={clsx('bottom-nav-button', page === id && 'active')} aria-current={page === id ? 'page' : undefined} onClick={() => changePage(id as Page)}><Icon /><span>{tr(labelKey)}</span></button>)}
      <button className="bottom-nav-button bottom-nav-create" onClick={startPlan}><span className="bottom-nav-create-mark"><Plus /></span><span>{tr('nav.create')}</span></button>
      {[{ id: 'friends', labelKey: 'nav.friends', icon: Users }, { id: 'plans', labelKey: 'nav.plans', icon: CalendarDays }].map(({ id, labelKey, icon: Icon }) => <button key={id} className={clsx('bottom-nav-button', page === id && 'active')} aria-current={page === id ? 'page' : undefined} onClick={() => changePage(id as Page)}><Icon /><span>{tr(labelKey)}</span></button>)}
    </nav>
    <main>
      {configurationError && <div className="notice error" role="alert">{configurationError}</div>}
      <AnimatePresence>{notice && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition} className={clsx('notice', 'app-notice', notice.error && 'error')} role={notice.error ? 'alert' : 'status'}><span>{notice.text}</span><button aria-label={tr('map.dismiss')} onClick={() => setNotice(null)}><X /></button></motion.div>}</AnimatePresence>
      {page === 'map' ? <div className="map-workspace">
        <aside className="map-sidebar"><div className="sidebar-intro"><span className="eyebrow"><span className="live-dot" />{isDemoMode ? tr('map.eyebrowDemo') : tr('map.eyebrow')}</span><h1>{tr('map.title')}<span>.</span></h1><p>{tr('map.subtitle')}</p><div className="intro-faces"><Avatar style="chill" /><Avatar style="spark" /><Avatar style="bold" /><span>{tr('map.newFaces')}</span></div></div>
          <label className="search-box"><Search /><span className="sr-only">{tr('map.search')}</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder={tr('map.search')} /></label>
          <div className="sidebar-list-heading"><strong>{tr('map.count', { count: filtered.length })}</strong><Sparkles /></div>
          <div className="mini-plans">{filtered.map(event => { const Icon = iconFor(event.category); return <motion.button key={event.id} whileTap={press} transition={transition} className={clsx('mini-plan', selectedId === event.id && 'selected')} onClick={() => select(event.id)}><span className={clsx('activity-icon', event.category)}><Icon /></span><span className="mini-plan-copy"><strong>{event.title}</strong><span>{timeLabel(event.startsAt)} · {tr('card.spots', { count: event.spotsRemaining })}</span></span><Avatar style={hostFor(event.hostId)?.avatarStyle} name={event.hostName} /></motion.button>; })}{!filtered.length && <p className="muted">{tr('map.noPlans')}</p>}</div><div className="sidebar-foot"><Heart />{tr('map.footer')}</div>
        </aside>
        <div className="map-stage"><Suspense fallback={<div className="map-loading"><Map /><h3>{tr('map.loading')}</h3></div>}><HangoutMap hangouts={filtered} selectedId={selectedId} picking={picking} pickedSpot={spot} onSelect={select} onPick={pick} showPublic={showPublic} showHot={showHot} /></Suspense>
          <div className="map-overlays"><div className="map-switches"><button role="switch" aria-checked={showPublic} className={clsx('map-switch', showPublic && 'on')} onClick={() => setShowPublic(!showPublic)}><Users />{tr('map.public')}<span className="toggle-track"><span /></span></button><button role="switch" aria-checked={showHot} className={clsx('map-switch', showHot && 'on')} onClick={() => setShowHot(!showHot)}><Flame />{tr('map.hot')}<span className="toggle-track"><span /></span></button></div><div className="map-vibes" aria-label={tr('map.vibes')}>{categories.slice(0, 6).map(({ id, labelKey, icon: Icon }) => <button key={id} className={clsx('map-vibe', category === id && 'active')} aria-pressed={category === id} onClick={() => setCategory(id)}><Icon /><span>{tr(labelKey)}</span></button>)}</div></div>
          <AnimatePresence mode="wait">{selected && !picking ? <motion.div key={selected.id} className="map-plan-dock" initial={{ opacity: 0, y: reduce ? 0 : parseFloat(t.spacing[4]) * 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={transition}><button className="dock-close" aria-label={tr('map.closePlan')} onClick={() => setSelectedId(null)}><X /></button><div className="dock-host"><Avatar style={hostFor(selected.hostId)?.avatarStyle} name={selected.hostName} /><span>{tr('map.dockHost', { name: selected.hostName })}</span><span className="dock-label">{selected.visibility === 'friends' ? tr('card.circle') : tr('event.open')}</span></div><h3>{selected.title}</h3><p className="dock-meta"><MapPin />{selected.location} · {dateLabel(selected.startsAt)}, {timeLabel(selected.startsAt)}</p><div className="dock-bottom"><button className="text-button" onClick={() => setModal({ kind: 'event', id: selected.id })}>{tr('map.details')}</button><JoinButton event={selected} busy={busy} onJoin={() => void join(selected)} onVisit={() => void perform(() => api.visitHangout(selected.id), tr('map.noticeCheckedIn'))} /></div></motion.div> : !picking && <motion.div key="prompt" className="map-prompt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transition}><span><Sparkles />{tr('map.prompt')}</span><button className="button" onClick={startPlan}><Plus />{tr('map.drop')}</button></motion.div>}</AnimatePresence>
          {picking && <button className="button secondary cancel-picking" onClick={() => { setPicking(false); setNotice(null); }}>{tr('map.cancelPick')}</button>}
          <AnimatePresence>{celebrate && <motion.div className="join-celebration" initial={{ scale: reduce ? 1 : t.motion.scale.press, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={transition} role="status"><Avatar style={data?.profile?.avatarStyle} size="large" /><h2>{tr('map.joinCelebration')}</h2><p>{tr('map.joinSub')}</p></motion.div>}</AnimatePresence>
        </div>
      </div> : page === 'friends' ? <section className="section"><div className="section-heading"><div><span className="eyebrow">{tr('friends.eyebrow')}</span><h2>{tr('friends.title')}</h2><p>{tr('friends.subtitle')}</p></div><button className="button accent" onClick={startPlan}><Plus />{tr('friends.plan')}</button></div>{data && <Friends data={data} busy={busy} onAction={perform} onSignIn={() => setModal({ kind: 'auth' })} />}</section> : <section className="section">
        <div className="browse-banner"><div><span className="eyebrow">{tr('browse.eyebrow')}</span><h1>{tr(page === 'plans' ? 'browse.titlePlans' : 'browse.titleExplore')}</h1></div><div className="browse-banner-note"><Avatar style="spark" size="large" /><h3>{tr(page === 'plans' ? 'browse.notePlans' : 'browse.noteExplore')}</h3></div></div>
        <div className="section-heading"><div><h2>{tr(page === 'plans' ? 'browse.plansTitle' : 'browse.exploreTitle')}</h2><p>{tr(page === 'plans' ? 'browse.plansSubtitle' : 'browse.exploreSubtitle')}</p></div><label className="search-box"><Search /><span className="sr-only">{tr('map.search')}</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder={tr('browse.search')} /></label></div>
        <div className="chips browse-chips">{categories.map(({ id, labelKey, icon: Icon }) => <button key={id} className={clsx('chip', category === id && 'active')} aria-pressed={category === id} onClick={() => setCategory(id)}><Icon />{tr(labelKey)}</button>)}</div>
        {filtered.length ? <div className="event-grid">{filtered.map(event => <EventCard key={event.id} event={event} host={hostFor(event.hostId)} onOpen={() => setModal({ kind: 'event', id: event.id })} />)}</div> : <div className="empty-state"><CalendarDays /><h3>{tr('browse.emptyTitle')}</h3><p>{tr('browse.emptySubtitle')}</p><button className="button" onClick={startPlan}>{tr('map.drop')}</button></div>}
      </section>}
      <div className="app-footnote"><span>{isDemoMode ? tr('map.footnoteDemo') : tr('map.footnoteLive')}</span><span><HeartHandshake />{tr('map.footnoteMade')}</span></div>
    </main>
    <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={() => setModal(null)} onClose={() => setModal(null)} onClick={e => { if (e.target === dialog.current) setModal(null); }}><div className="dialog-header"><h3 id="dialog-title">{title}</h3><button className="icon-button" aria-label={tr('map.close')} onClick={() => setModal(null)}><X /></button></div><div className="dialog-body">
      {modal?.kind === 'create' && spot && <CreateForm busy={busy} spot={spot} onSubmit={input => perform(async () => { await api.createHangout(input); setSpot(null); }, tr('map.noticeCreated'), true)} />}
      {modal?.kind === 'edit' && editing && <CreateForm busy={busy} spot={{ latitude: editing.latitude, longitude: editing.longitude }} initial={editing} onSubmit={input => perform(() => api.updateHangout(editing.id, input), tr('map.noticeUpdated'), true)} />}
      {modal?.kind === 'auth' && <AuthForm busy={busy} onAction={perform} recovery={recovery} />}
      {modal?.kind === 'profile' && data?.profile && <ProfileForm profile={data.profile} busy={busy} onAction={perform} />}
      {modal?.kind === 'event' && current && <EventDetails event={current} host={hostFor(current.hostId)} busy={busy} onAction={perform} onJoin={() => void join(current)} onEdit={() => setModal({ kind: 'edit', id: current.id })} onMap={() => { setModal(null); setPage('map'); select(current.id); }} />}
      {notice?.error && <p className="form-error" role="alert">{notice.text}</p>}
    </div></dialog>
  </div>;
}

function JoinButton({ event, busy, onJoin, onVisit }: { event: Hangout; busy: boolean; onJoin: () => void; onVisit: () => void }) {
  const { t: tr } = useTranslation();
  const reduce = useReducedMotion();
  const past = Date.parse(event.startsAt) <= Date.now();
  const closed = event.status !== 'active' || (past && !event.isJoined);
  return <motion.button whileTap={reduce ? undefined : { scale: t.motion.scale.press }} transition={{ duration: t.motion.duration.uiDefault / 1000, ease }} className={clsx('button', event.isVisited ? 'secondary' : 'accent')} disabled={busy || event.isVisited || closed || (!event.isJoined && event.spotsRemaining === 0)} onClick={event.isJoined ? onVisit : onJoin}>{event.isVisited ? <><Check />{tr('event.checked')}</> : event.status === 'canceled' ? tr('event.canceledBtn') : past && !event.isJoined ? tr('event.pastPlan') : event.isJoined ? <><MapPin />{tr('event.imHere')}</> : event.spotsRemaining === 0 ? tr('event.full') : <><Plus />{tr('event.imIn')}</>}</motion.button>;
}

function EventCard({ event, host, onOpen }: { event: Hangout; host?: Profile; onOpen: () => void }) {
  const { t: tr } = useTranslation();
  const Icon = iconFor(event.category); const reduce = useReducedMotion();
  const past = Date.parse(event.startsAt) <= Date.now();
  return <motion.article whileHover={reduce ? undefined : { y: -parseFloat(t.spacing[1]) * 16 }} transition={{ duration: t.motion.duration.uiDefault / 1000, ease }} className="event-card"><div className={clsx('activity-art', event.category)}><Icon className="activity-art-symbol" /><span className="activity-art-avatar"><Avatar style={host?.avatarStyle} size="large" /></span><span className="event-tag">{event.status === 'canceled' ? tr('card.canceled') : past ? tr('card.past') : event.isHost ? tr('card.yourPlan') : event.isJoined ? tr('card.youGoing') : event.visibility === 'friends' ? tr('card.circle') : tr('card.newFaces')}</span></div><div className="event-content"><p className="event-meta"><CalendarDays />{dateLabel(event.startsAt)} · {timeLabel(event.startsAt)}</p><h3><button className="title-button" onClick={onOpen}>{event.title}</button></h3><p className="event-place"><MapPin />{event.location}</p><div className="event-bottom"><span className="attendees"><Avatar style={host?.avatarStyle} name={event.hostName} /><span>{event.status === 'canceled' ? tr('card.canceled') : past ? tr('card.past') : tr('card.spots', { count: event.spotsRemaining })}</span></span><button className="button accent" onClick={onOpen}>{tr('card.see')}</button></div></div></motion.article>;
}

function EventDetails({ event, host, busy, onAction, onJoin, onEdit, onMap }: { event: Hangout; host?: Profile; busy: boolean; onAction: Action; onJoin: () => void; onEdit: () => void; onMap: () => void }) {
  const { t: tr } = useTranslation();
  const [cancel, setCancel] = useState(false);
  const past = Date.parse(event.startsAt) <= Date.now();
  return <><div className="detail-intro"><Avatar style={host?.avatarStyle} size="large" /><div><span className="muted">{tr('event.hostMaking', { name: event.hostName })}</span><h2>{event.title}</h2></div></div><div className="detail-list"><p><CalendarDays />{dateLabel(event.startsAt)} · {timeLabel(event.startsAt)}</p><p><MapPin />{event.location}</p><p><Users />{tr('event.spots', { count: event.participantCount, capacity: event.capacity })} · {event.visibility === 'friends' ? tr('event.friendsOnly') : tr('event.open')}</p>{event.status === 'canceled' && <p><X />{tr('event.canceled')}</p>}{event.status === 'active' && past && <p><Check />{tr('event.past')}</p>}{event.visitCount > 0 && <p><Flame />{tr('event.checkins', { count: event.visitCount })}</p>}</div><p>{event.description}</p><div className="detail-actions"><JoinButton event={event} busy={busy} onJoin={onJoin} onVisit={() => void onAction(() => api.visitHangout(event.id), tr('map.noticeCheckedIn'))} /><button className="button secondary" onClick={onMap}><Map />{tr('event.showMap')}</button></div>{event.isJoined && !event.isHost && event.status === 'active' && <button className="text-button" disabled={busy} onClick={() => void onAction(() => api.leaveHangout(event.id), tr('map.noticeLeft'), true)}>{tr('event.leave')}</button>}{event.isHost && event.status === 'active' && !past && <button className="text-button" disabled={busy} onClick={onEdit}>{tr('event.edit')}</button>}{event.isHost && event.status === 'active' && <button className="text-button" onClick={() => setCancel(!cancel)}>{tr('event.cancel')}</button>}{cancel && <div className="form"><p>{tr('event.cancelConfirm')}</p><button className="button danger" disabled={busy} onClick={() => void onAction(() => api.cancelHangout(event.id), tr('map.noticeCanceled'), true)}>{tr('event.cancelYes')}</button></div>}</>;
}

function Friends({ data, busy, onAction, onSignIn }: { data: AppData; busy: boolean; onAction: Action; onSignIn: () => void }) {
  const { t: tr } = useTranslation();
  const [query, setQuery] = useState('');
  if (!data.profile) return <div className="empty-state"><Users /><h3>{tr('friends.emptyTitle')}</h3><p>{tr('friends.emptySubtitle')}</p><button className="button" onClick={onSignIn}>{tr('nav.signIn')}</button></div>;
  const requests = data.friendships.filter(f => f.status === 'pending' && f.addresseeId === data.profile!.id);
  const friends = data.friendships.filter(f => f.status === 'accepted');
  const pending = data.friendships.filter(f => f.status === 'pending' && f.requesterId === data.profile!.id);
  const people = data.people.filter(p => p.id !== data.profile!.id && !data.friendships.some(f => f.other.id === p.id) && `${p.displayName} ${p.username ?? ''}`.toLowerCase().includes(query.toLowerCase()));
  return <>{requests.length > 0 && <><h3 className="subheading">{tr('friends.requests')}</h3><div className="people-grid">{requests.map(f => <Person key={f.id} profile={f.other}><button className="button accent" disabled={busy} onClick={() => void onAction(() => api.respondToFriendship(f.id, true), tr('map.noticeAccepted'))}>{tr('friends.accept')}</button><button className="icon-button" aria-label={tr('friends.decline', { name: f.other.displayName })} disabled={busy} onClick={() => void onAction(() => api.respondToFriendship(f.id, false), tr('map.noticeDeclined'))}><X /></button></Person>)}</div></>}
    <h3 className="subheading">{tr('friends.circle')}</h3><div className="people-grid">{friends.map(f => <Person key={f.id} profile={f.other}><span className="friend-badge"><Check />{tr('friends.badge')}</span><button className="text-button" disabled={busy} onClick={() => void onAction(() => api.removeFriendship(f.id), tr('map.noticeRemoved'))}>{tr('friends.remove')}</button></Person>)}</div>
    {pending.length > 0 && <><h3 className="subheading">{tr('friends.saidHello')}</h3><div className="people-grid">{pending.map(f => <Person key={f.id} profile={f.other}><button className="text-button" disabled={busy} onClick={() => void onAction(() => api.removeFriendship(f.id), tr('map.noticeWithdrawn'))}>{tr('friends.withdraw')}</button></Person>)}</div></>}
    <div className="section-heading new-faces-heading"><h3>{tr('friends.room')}</h3><label className="search-box"><Search /><span className="sr-only">{tr('friends.find')}</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder={tr('friends.name')} /></label></div><div className="people-grid">{people.map(person => <Person key={person.id} profile={person}><button className="button secondary" disabled={busy} onClick={() => void onAction(() => api.requestFriendship(person.id), tr('map.noticeHello'))}><Plus />{tr('friends.sayHello')}</button></Person>)}</div>{!people.length && <p className="muted">{tr('friends.none')}</p>}
  </>;
}
function Person({ profile, children }: { profile: Profile; children: ReactNode }) { const { t: tr } = useTranslation(); return <article className="person-card"><Avatar style={profile.avatarStyle} name={profile.displayName} size="large" /><div className="person-info"><h3>{profile.displayName}</h3><p>{profile.bio || tr('friends.upFor')}</p></div><div className="person-actions">{children}</div></article>; }
