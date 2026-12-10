import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CalendarDays, Check, Coffee, Compass, Flame, Gamepad2, Heart, HeartHandshake, Map, MapPin, Plus, Search, Sparkles, Sprout, Users, Utensils, Volleyball, X } from 'lucide-react';
import clsx from 'clsx';
import { api, configurationError, isDemoMode, isPasswordRecovery, subscribeToDataChanges, subscribeToPasswordRecovery } from './data/client';
import type { AppData, Hangout, Profile } from './data/types';
import { tokens as t } from './design/tokens';
import { Avatar } from './components/Avatar';
import { AuthForm, CreateForm, ProfileForm, type Action, type Spot } from './components/PlanForms';

const HangoutMap = lazy(() => import('./components/HangoutMap'));
type Page = 'map' | 'browse' | 'plans' | 'friends';
type Modal = { kind: 'create' | 'auth' | 'profile' } | { kind: 'event' | 'edit'; id: string };
const categories: { id: Hangout['category'] | 'all'; label: string; icon: typeof Coffee }[] = [
  { id: 'all', label: 'All vibes', icon: Sparkles }, { id: 'coffee', label: 'Coffee', icon: Coffee },
  { id: 'food', label: 'Food', icon: Utensils }, { id: 'outdoors', label: 'Outside', icon: Sprout },
  { id: 'sports', label: 'Play', icon: Volleyball }, { id: 'games', label: 'Games', icon: Gamepad2 },
  { id: 'culture', label: 'Culture', icon: Compass },
];
const iconFor = (category: string) => categories.find(c => c.id === category)?.icon ?? Sparkles;
const dateLabel = (date: string) => new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(date));
const timeLabel = (date: string) => new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date(date));
const ease = t.motion.easing.standard.match(/[\d.]+/g)!.map(Number) as [number, number, number, number];

export default function MapApp() {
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
    setNotice({ text: 'Pick your spot on the map. We’ll take it from there.' });
  };
  const pick = useCallback((point: Spot) => { setSpot(point); setPicking(false); setModal({ kind: 'create' }); setNotice(null); }, []);
  const select = useCallback((id: string) => { setSelectedId(id); setPicking(false); setSpot(null); }, []);
  const join = async (event: Hangout) => {
    if (!data?.profile) { setModal({ kind: 'auth' }); return; }
    if (await perform(() => api.joinHangout(event.id), 'You’re in! Find this hangout under My plans.')) {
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
  const title = modal?.kind === 'create' ? 'Drop a good plan.' : modal?.kind === 'edit' ? 'Tune the plan.' : modal?.kind === 'auth' ? 'Find your people.' : modal?.kind === 'profile' ? 'Make it you.' : 'The good details';
  const press = reduce ? undefined : { scale: t.motion.scale.press };
  const transition = { duration: (reduce ? 0 : t.motion.duration.uiDefault) / 1000, ease };

  return <div className={clsx('page', 'hangout-app', page === 'map' && 'map-page')}>
    <header className="topbar"><button className="brand" aria-label="Hangout home" onClick={() => changePage('map')}><span className="brand-mark"><HeartHandshake /></span>hangout<span className="brand-period">.</span></button>
      <nav className="nav" aria-label="Main navigation">{([{ id: 'map', label: 'The map', icon: Map }, { id: 'browse', label: 'Explore', icon: Compass }, { id: 'friends', label: 'Friends', icon: Users }, { id: 'plans', label: 'My plans', icon: CalendarDays }] as const).map(({ id, label, icon: Icon }) => <button key={id} className={clsx('nav-button', page === id && 'active')} aria-current={page === id ? 'page' : undefined} onClick={() => changePage(id)}><Icon /><span>{label}</span></button>)}</nav>
      <div className="top-actions"><motion.button whileTap={press} transition={transition} className="button accent" onClick={startPlan}><Plus /><span className="create-label">Drop a plan</span><span className="sr-only">Create a hangout</span></motion.button>{data?.profile ? <button className="profile-button" aria-label="Your profile and avatar" onClick={() => setModal({ kind: 'profile' })}><Avatar style={data.profile.avatarStyle} name={data.profile.displayName} /></button> : <button className="text-button" onClick={() => setModal({ kind: 'auth' })}>Sign in</button>}</div>
    </header>
    <main>
      {configurationError && <div className="notice error" role="alert">{configurationError}</div>}
      <AnimatePresence>{notice && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition} className={clsx('notice', 'app-notice', notice.error && 'error')} role={notice.error ? 'alert' : 'status'}><span>{notice.text}</span><button aria-label="Dismiss notification" onClick={() => setNotice(null)}><X /></button></motion.div>}</AnimatePresence>
      {page === 'map' ? <div className="map-workspace">
        <aside className="map-sidebar"><div className="sidebar-intro"><span className="eyebrow"><span className="live-dot" />{isDemoMode ? 'Lisbon · sample plans' : 'Your next good story'}</span><h1>Out here<span>.</span></h1><p>A little spontaneous.<br />A lot more together.</p><div className="intro-faces"><Avatar style="chill" /><Avatar style="spark" /><Avatar style="bold" /><span>New faces welcome.</span></div></div>
          <label className="search-box"><Search /><span className="sr-only">Search plans</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Find your kind of plan" /></label>
          <div className="sidebar-list-heading"><strong>{filtered.length} good reasons to go out</strong><Sparkles /></div>
          <div className="mini-plans">{filtered.map(event => { const Icon = iconFor(event.category); return <motion.button key={event.id} whileTap={press} transition={transition} className={clsx('mini-plan', selectedId === event.id && 'selected')} onClick={() => select(event.id)}><span className={clsx('activity-icon', event.category)}><Icon /></span><span className="mini-plan-copy"><strong>{event.title}</strong><span>{timeLabel(event.startsAt)} · {event.spotsRemaining} spots left</span></span><Avatar style={hostFor(event.hostId)?.avatarStyle} name={event.hostName} /></motion.button>; })}{!filtered.length && <p className="muted">No plans match yet. Start one, or try another vibe.</p>}</div><div className="sidebar-foot"><Heart />Less scrolling. More stories.</div>
        </aside>
        <div className="map-stage"><Suspense fallback={<div className="map-loading"><Map /><h3>Finding the good spots…</h3></div>}><HangoutMap hangouts={filtered} selectedId={selectedId} picking={picking} pickedSpot={spot} onSelect={select} onPick={pick} showPublic={showPublic} showHot={showHot} /></Suspense>
          <div className="map-overlays"><div className="map-switches"><button role="switch" aria-checked={showPublic} className={clsx('map-switch', showPublic && 'on')} onClick={() => setShowPublic(!showPublic)}><Users />Public plans<span className="toggle-track"><span /></span></button><button role="switch" aria-checked={showHot} className={clsx('map-switch', showHot && 'on')} onClick={() => setShowHot(!showHot)}><Flame />Hot spots<span className="toggle-track"><span /></span></button></div><div className="map-vibes" aria-label="Map interests">{categories.slice(0, 6).map(({ id, label, icon: Icon }) => <button key={id} className={clsx('map-vibe', category === id && 'active')} aria-pressed={category === id} onClick={() => setCategory(id)}><Icon /><span>{label}</span></button>)}</div></div>
          <AnimatePresence mode="wait">{selected && !picking ? <motion.div key={selected.id} className="map-plan-dock" initial={{ opacity: 0, y: reduce ? 0 : parseFloat(t.spacing[4]) * 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={transition}><button className="dock-close" aria-label="Close selected plan" onClick={() => setSelectedId(null)}><X /></button><div className="dock-host"><Avatar style={hostFor(selected.hostId)?.avatarStyle} name={selected.hostName} /><span>{selected.hostName} is up for a hangout</span><span className="dock-label">{selected.visibility === 'friends' ? 'Your circle' : 'Open invite'}</span></div><h3>{selected.title}</h3><p className="dock-meta"><MapPin />{selected.location} · {dateLabel(selected.startsAt)}, {timeLabel(selected.startsAt)}</p><div className="dock-bottom"><button className="text-button" onClick={() => setModal({ kind: 'event', id: selected.id })}>The details</button><JoinButton event={selected} busy={busy} onJoin={() => void join(selected)} onVisit={() => void perform(() => api.visitHangout(selected.id), 'Checked in. Have a good hangout!')} /></div></motion.div> : !picking && <motion.div key="prompt" className="map-prompt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transition}><span><Sparkles />Your next “glad I went” is on this map.</span><button className="button" onClick={startPlan}><Plus />Drop a plan</button></motion.div>}</AnimatePresence>
          {picking && <button className="button secondary cancel-picking" onClick={() => { setPicking(false); setNotice(null); }}>Cancel pin placement</button>}
          <AnimatePresence>{celebrate && <motion.div className="join-celebration" initial={{ scale: reduce ? 1 : t.motion.scale.press, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={transition} role="status"><Avatar style={data?.profile?.avatarStyle} size="large" /><h2>You’re in!</h2><p>Good company. Good call.</p></motion.div>}</AnimatePresence>
        </div>
      </div> : page === 'friends' ? <section className="section"><div className="section-heading"><div><span className="eyebrow">Familiar faces. New favorites.</span><h2>Your kind of people.</h2><p>Say hello. Make a plan. See where it goes.</p></div><button className="button accent" onClick={startPlan}><Plus />Plan with friends</button></div>{data && <Friends data={data} busy={busy} onAction={perform} onSignIn={() => setModal({ kind: 'auth' })} />}</section> : <section className="section">
        <div className="browse-banner"><div><span className="eyebrow">No big occasion needed.</span><h1>{page === 'plans' ? <>IT’S A<br />PLAN.</> : <>GO OUT.<br />LINK UP.</>}</h1></div><div className="browse-banner-note"><Avatar style="spark" size="large" /><h3>{page === 'plans' ? 'See you there.' : 'Go solo. Leave with a story.'}</h3></div></div>
        <div className="section-heading"><div><h2>{page === 'plans' ? 'Your good plans.' : 'What’s your vibe?'}</h2><p>{page === 'plans' ? 'The things you said yes to.' : 'Browse the plans. Find the people. Show up as you.'}</p></div><label className="search-box"><Search /><span className="sr-only">Search plans</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a plan…" /></label></div>
        <div className="chips browse-chips">{categories.map(({ id, label, icon: Icon }) => <button key={id} className={clsx('chip', category === id && 'active')} aria-pressed={category === id} onClick={() => setCategory(id)}><Icon />{label}</button>)}</div>
        {filtered.length ? <div className="event-grid">{filtered.map(event => <EventCard key={event.id} event={event} host={hostFor(event.hostId)} onOpen={() => setModal({ kind: 'event', id: event.id })} />)}</div> : <div className="empty-state"><CalendarDays /><h3>Your next plan is out there.</h3><p>Try another vibe, or be the one who gets something going.</p><button className="button" onClick={startPlan}>Drop a plan</button></div>}
      </section>}
      <div className="app-footnote"><span>{isDemoMode ? 'Preview · sample people and check-ins, saved on this device' : 'Good plans start with a hello.'}</span><span><HeartHandshake />Made for real-life moments.</span></div>
    </main>
    <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={() => setModal(null)} onClose={() => setModal(null)} onClick={e => { if (e.target === dialog.current) setModal(null); }}><div className="dialog-header"><h3 id="dialog-title">{title}</h3><button className="icon-button" aria-label="Close dialog" onClick={() => setModal(null)}><X /></button></div><div className="dialog-body">
      {modal?.kind === 'create' && spot && <CreateForm busy={busy} spot={spot} onSubmit={input => perform(async () => { await api.createHangout(input); setSpot(null); }, 'Your plan is on the map. Let the good times find you.', true)} />}
      {modal?.kind === 'edit' && editing && <CreateForm busy={busy} spot={{ latitude: editing.latitude, longitude: editing.longitude }} initial={editing} onSubmit={input => perform(() => api.updateHangout(editing.id, input), 'Plan updated. See you there.', true)} />}
      {modal?.kind === 'auth' && <AuthForm busy={busy} onAction={perform} recovery={recovery} />}
      {modal?.kind === 'profile' && data?.profile && <ProfileForm profile={data.profile} busy={busy} onAction={perform} />}
      {modal?.kind === 'event' && current && <EventDetails event={current} host={hostFor(current.hostId)} busy={busy} onAction={perform} onJoin={() => void join(current)} onEdit={() => setModal({ kind: 'edit', id: current.id })} onMap={() => { setModal(null); setPage('map'); select(current.id); }} />}
      {notice?.error && <p className="form-error" role="alert">{notice.text}</p>}
    </div></dialog>
  </div>;
}

function JoinButton({ event, busy, onJoin, onVisit }: { event: Hangout; busy: boolean; onJoin: () => void; onVisit: () => void }) {
  const reduce = useReducedMotion();
  const past = Date.parse(event.startsAt) <= Date.now();
  const closed = event.status !== 'active' || (past && !event.isJoined);
  return <motion.button whileTap={reduce ? undefined : { scale: t.motion.scale.press }} transition={{ duration: t.motion.duration.uiDefault / 1000, ease }} className={clsx('button', event.isVisited ? 'secondary' : 'accent')} disabled={busy || event.isVisited || closed || (!event.isJoined && event.spotsRemaining === 0)} onClick={event.isJoined ? onVisit : onJoin}>{event.isVisited ? <><Check />Checked in</> : event.status === 'canceled' ? 'Canceled' : past && !event.isJoined ? 'Past plan' : event.isJoined ? <><MapPin />I’m here</> : event.spotsRemaining === 0 ? 'Full house' : <><Plus />I’m in</>}</motion.button>;
}

function EventCard({ event, host, onOpen }: { event: Hangout; host?: Profile; onOpen: () => void }) {
  const Icon = iconFor(event.category); const reduce = useReducedMotion();
  const past = Date.parse(event.startsAt) <= Date.now();
  return <motion.article whileHover={reduce ? undefined : { y: -parseFloat(t.spacing[1]) * 16 }} transition={{ duration: t.motion.duration.uiDefault / 1000, ease }} className="event-card"><div className={clsx('activity-art', event.category)}><Icon className="activity-art-symbol" /><span className="activity-art-avatar"><Avatar style={host?.avatarStyle} size="large" /></span><span className="event-tag">{event.status === 'canceled' ? 'Canceled' : past ? 'Past plan' : event.isHost ? 'Your plan' : event.isJoined ? 'You’re going' : event.visibility === 'friends' ? 'Your circle' : 'New faces welcome'}</span></div><div className="event-content"><p className="event-meta"><CalendarDays />{dateLabel(event.startsAt)} · {timeLabel(event.startsAt)}</p><h3><button className="title-button" onClick={onOpen}>{event.title}</button></h3><p className="event-place"><MapPin />{event.location}</p><div className="event-bottom"><span className="attendees"><Avatar style={host?.avatarStyle} name={event.hostName} /><span>{event.status === 'canceled' ? 'Canceled' : past ? 'Past plan' : `${event.spotsRemaining} spots left`}</span></span><button className="button accent" onClick={onOpen}>See plan</button></div></div></motion.article>;
}

function EventDetails({ event, host, busy, onAction, onJoin, onEdit, onMap }: { event: Hangout; host?: Profile; busy: boolean; onAction: Action; onJoin: () => void; onEdit: () => void; onMap: () => void }) {
  const [cancel, setCancel] = useState(false);
  const past = Date.parse(event.startsAt) <= Date.now();
  return <><div className="detail-intro"><Avatar style={host?.avatarStyle} size="large" /><div><span className="muted">{event.hostName} is making a plan</span><h2>{event.title}</h2></div></div><div className="detail-list"><p><CalendarDays />{dateLabel(event.startsAt)} at {timeLabel(event.startsAt)}</p><p><MapPin />{event.location}</p><p><Users />{event.participantCount} of {event.capacity} people · {event.visibility === 'friends' ? 'Friends only' : 'Open invite'}</p>{event.status === 'canceled' && <p><X />This plan was canceled</p>}{event.status === 'active' && past && <p><Check />This plan has already happened</p>}{event.visitCount > 0 && <p><Flame />{event.visitCount} check-ins at this plan</p>}</div><p>{event.description}</p><div className="detail-actions"><JoinButton event={event} busy={busy} onJoin={onJoin} onVisit={() => void onAction(() => api.visitHangout(event.id), 'You’re checked in. Enjoy the company!')} /><button className="button secondary" onClick={onMap}><Map />Show on map</button></div>{event.isJoined && !event.isHost && event.status === 'active' && <button className="text-button" disabled={busy} onClick={() => void onAction(() => api.leaveHangout(event.id), 'You’ve left this plan.', true)}>Leave this plan</button>}{event.isHost && event.status === 'active' && !past && <button className="text-button" disabled={busy} onClick={onEdit}>Edit plan</button>}{event.isHost && event.status === 'active' && <button className="text-button" onClick={() => setCancel(!cancel)}>Cancel this plan</button>}{cancel && <div className="form"><p>Cancel this hangout for everyone?</p><button className="button danger" disabled={busy} onClick={() => void onAction(() => api.cancelHangout(event.id), 'The plan is canceled.', true)}>Yes, cancel it</button></div>}</>;
}

function Friends({ data, busy, onAction, onSignIn }: { data: AppData; busy: boolean; onAction: Action; onSignIn: () => void }) {
  const [query, setQuery] = useState('');
  if (!data.profile) return <div className="empty-state"><Users /><h3>Your circle starts here.</h3><p>Sign in to say hello and make friends-only plans.</p><button className="button" onClick={onSignIn}>Sign in</button></div>;
  const requests = data.friendships.filter(f => f.status === 'pending' && f.addresseeId === data.profile!.id);
  const friends = data.friendships.filter(f => f.status === 'accepted');
  const pending = data.friendships.filter(f => f.status === 'pending' && f.requesterId === data.profile!.id);
  const people = data.people.filter(p => p.id !== data.profile!.id && !data.friendships.some(f => f.other.id === p.id) && `${p.displayName} ${p.username ?? ''}`.toLowerCase().includes(query.toLowerCase()));
  return <>{requests.length > 0 && <><h3 className="subheading">A hello for you</h3><div className="people-grid">{requests.map(f => <Person key={f.id} profile={f.other}><button className="button accent" disabled={busy} onClick={() => void onAction(() => api.respondToFriendship(f.id, true), 'New friend. New memories waiting.')}>Accept</button><button className="icon-button" aria-label={`Decline ${f.other.displayName}’s request`} disabled={busy} onClick={() => void onAction(() => api.respondToFriendship(f.id, false), 'Request declined.')}><X /></button></Person>)}</div></>}
    <h3 className="subheading">Your circle</h3><div className="people-grid">{friends.map(f => <Person key={f.id} profile={f.other}><span className="friend-badge"><Check />Friends</span><button className="text-button" disabled={busy} onClick={() => void onAction(() => api.removeFriendship(f.id), 'Removed from your circle.')}>Remove</button></Person>)}</div>
    {pending.length > 0 && <><h3 className="subheading">You said hello</h3><div className="people-grid">{pending.map(f => <Person key={f.id} profile={f.other}><button className="text-button" disabled={busy} onClick={() => void onAction(() => api.removeFriendship(f.id), 'Request withdrawn.')}>Withdraw request</button></Person>)}</div></>}
    <div className="section-heading new-faces-heading"><h3>Room for new faces</h3><label className="search-box"><Search /><span className="sr-only">Find people</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Name or username" /></label></div><div className="people-grid">{people.map(person => <Person key={person.id} profile={person}><button className="button secondary" disabled={busy} onClick={() => void onAction(() => api.requestFriendship(person.id), 'Your hello is on its way.')}><Plus />Say hello</button></Person>)}</div>{!people.length && <p className="muted">No new faces match this search.</p>}
  </>;
}
function Person({ profile, children }: { profile: Profile; children: ReactNode }) { return <article className="person-card"><Avatar style={profile.avatarStyle} name={profile.displayName} size="large" /><div className="person-info"><h3>{profile.displayName}</h3><p>{profile.bio || 'Up for a good plan.'}</p></div><div className="person-actions">{children}</div></article>; }
