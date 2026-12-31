import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useUuiContext } from '@epam/uui-core';
import { Avatar, Button, FlexRow, FlexSpacer, IconButton, LinkButton, Panel, ProgressBar, SearchInput, StatusIndicator, TabButton, Tag, Text } from '@epam/uui';
import * as I from './icons.js';
import { initials, avatar, BRAND, MENTOR, ACCOUNT_NAV, INITIAL_PREFS, availabilityLabel, timeLabel, toIso } from './data.js';
import {
    MENTOR_NAV, MENTOR_PAGE_TITLES, MENTOR_ROLE_LABEL, MENTEES, PEER_CONNECTS, INITIAL_FEEDBACK, INITIAL_MENTOR_INBOX,
    INITIAL_MENTOR_PROFILE, MENTOR_PROGRAM, MENTOR_NOTIFICATIONS,
    menteeById, traineeStatus, personOf, previewOf,
} from './mentorData.js';
import { LogoutModal } from './modals.jsx';
import { TraineeModal, JoinPeerModal, PeerDetailsModal } from './mentorModals.jsx';
import { PersonChat, Notifications } from './screens.jsx';
import { Calling } from './call.jsx';
import { Profile, Settings } from './profile.jsx';
import { usePersistedState } from './usePersistedState.js';

const parseIso = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
};
const addDays = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return toIso(d);
};
/** "Fri, Jan 1": weekday and date, never "Tomorrow". Used for upcoming peer connects, which all fall on a Friday. */
const shortDate = (iso) => parseIso(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
/** "Today", "Tomorrow", "Yesterday", otherwise "Mon, Jan 4". */
const dayLabel = (iso) => {
    if (iso === addDays(0)) return 'Today';
    if (iso === addDays(1)) return 'Tomorrow';
    if (iso === addDays(-1)) return 'Yesterday';
    return shortDate(iso);
};
const byWhen = (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);

/** The two trainees of a peer connect. */
const pairOf = (c) => [menteeById(c.a), menteeById(c.b)];
/** One entry per peer connect: the same two trainees at the same date and time are never listed twice. */
const uniqueConnects = (list) => {
    const seen = new Set();
    return list.filter((c) => {
        const key = `${[c.a, c.b].sort().join('+')}|${c.date}|${c.time}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
};
const pairNames = (c) => pairOf(c).map((t) => t.name).join(' & ');
/** What the chat and call screens need to talk to the pair as one group. */
const groupOf = (c) => ({ id: c.id, name: pairNames(c), members: pairOf(c).map((t) => t.name), role: 'Group', online: true });

const Empty = ({ children }) => <Text size="none" fontSize="14" color="secondary" cx="m-empty">{children}</Text>;

function StatusTag({ trainee }) {
    const attention = traineeStatus(trainee) === 'attention';
    return <StatusIndicator size="18" fill="outline" color={attention ? 'warning' : 'success'} caption={attention ? 'Needs attention' : 'On track'} />;
}

/** Availability as the trainee's chat shows it: Available or Offline. */
const Presence = ({ trainee }) => (
    <StatusIndicator size="18" color={trainee.online ? 'success' : 'neutral'} caption={trainee.online ? 'Available' : 'Offline'} />
);

/** Both trainees of a peer connect, each with a profile picture and name. */
function Pair({ connect }) {
    const [x, y] = pairOf(connect);
    return (
        <span className="pc-pair" role="group" aria-label={`Participants: ${x.name} and ${y.name}`}>
            {[x, y].map((t) => (
                <span key={t.id} className="pc-person">
                    <Avatar img={avatar(t.name)} size="36" alt="" />
                    <span className="pc-name">{t.name}</span>
                </span>
            ))}
        </span>
    );
}

/* ---------- Dashboard ---------- */

function MentorDashboard({ mentees, upcoming, goTo, openTrainee }) {
    const attention = mentees.filter((t) => traineeStatus(t) === 'attention').length;
    const average = Math.round(mentees.reduce((sum, t) => sum + t.progress, 0) / mentees.length);
    const stats = [
        { id: 'trainees', label: 'Assigned trainees', value: mentees.length, caption: attention ? `${attention} need attention` : 'All on track' },
        { id: 'peers', label: 'Peer connects this week', value: upcoming.length, caption: upcoming.length ? shortDate(upcoming[0].date) : 'None scheduled' },
        { id: 'progress', label: 'Average progress', value: `${average}%`, progress: average },
    ];
    const watch = [...mentees].sort((a, b) => a.progress - b.progress).slice(0, 5);

    return (
        <div className="stack">
            <div className="greeting">
                <h2>Welcome back, {MENTOR.name.split(' ')[0]}</h2>
                <Text size="none" fontSize="14" color="secondary">Here is how your trainees are doing this week.</Text>
            </div>

            <div className="m-grid3">
                {stats.map((s) => (
                    <Panel key={s.id} background="surface-main" cx="card stat-card">
                        <Text size="none" fontSize="14" color="secondary">{s.label}</Text>
                        <div className="stat-value">{s.value}</div>
                        <div className="stat-foot">
                            {s.progress != null
                                ? <ProgressBar cx="progress-slim" progress={s.progress} hideLabel rawProps={{ 'aria-hidden': true }} />
                                : <Text size="none" fontSize="12" color="secondary">{s.caption}</Text>}
                        </div>
                    </Panel>
                ))}
            </div>

            <div className="m-grid2">
                <Panel background="surface-main" cx="card">
                    <FlexRow cx="card-head">
                        <h2 className="card-title">Trainees to watch</h2>
                        <FlexSpacer />
                        <LinkButton caption="View all" size="30" onClick={() => goTo('trainees')} />
                    </FlexRow>
                    <ul className="m-list">
                        {watch.map((t) => (
                            <li key={t.id}>
                                <button type="button" className="m-row" onClick={() => openTrainee(t)}>
                                    <Avatar img={avatar(t.name)} size="36" alt="" />
                                    <span className="m-row-main">
                                        <span className="m-row-title">{t.name}</span>
                                        <span className="m-row-sub">{t.focus}</span>
                                    </span>
                                    <span className="m-row-bar" aria-hidden="true"><ProgressBar cx="progress-slim" progress={t.progress} hideLabel /></span>
                                    <span className="m-row-pct">{t.progress}%</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </Panel>

                <Panel background="surface-main" cx="card">
                    <FlexRow cx="card-head">
                        <h2 className="card-title">Upcoming peer connects</h2>
                        <FlexSpacer />
                        <LinkButton caption="View all" size="30" onClick={() => goTo('peers')} />
                    </FlexRow>
                    {upcoming.length === 0 && <Empty>No upcoming peer connects.</Empty>}
                    <ul className="m-list">
                        {upcoming.slice(0, 4).map((c) => (
                            <li key={c.id} className="m-row static">
                                <span className="m-date"><b>{shortDate(c.date)}</b>{timeLabel(c.time)}</span>
                                <span className="m-row-main">
                                    <span className="m-row-title">{pairNames(c)}</span>
                                    <span className="m-row-sub">{c.topic}</span>
                                </span>
                                <Tag caption={c.mode} size="24" />
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>
        </div>
    );
}

/* ---------- My Trainees ---------- */

const TRAINEE_FILTERS = [['all', 'All'], ['on-track', 'On track'], ['attention', 'Needs attention']];

function Trainees({ mentees, message }) {
    const [q, setQ] = useState('');
    const [filter, setFilter] = useState('all');
    const counts = { all: mentees.length, 'on-track': mentees.filter((t) => traineeStatus(t) === 'on-track').length, attention: mentees.filter((t) => traineeStatus(t) === 'attention').length };
    const term = q.trim().toLowerCase();
    const rows = mentees.filter((t) => (filter === 'all' || traineeStatus(t) === filter) && (!term || t.name.toLowerCase().includes(term)));

    return (
        <div className="stack">
            <FlexRow columnGap="12" cx="m-toolbar">
                <FlexRow columnGap="0" rawProps={{ role: 'tablist', 'aria-label': 'Filter trainees' }}>
                    {TRAINEE_FILTERS.map(([id, label]) => (
                        <TabButton key={id} caption={`${label} (${counts[id]})`} size="36" isActive={filter === id} onClick={() => setFilter(id)} />
                    ))}
                </FlexRow>
                <FlexSpacer />
                <div className="m-search">
                    <label className="sr-only" htmlFor="m-trainee-search">Search trainees</label>
                    <SearchInput id="m-trainee-search" value={q} onValueChange={setQ} placeholder="Search trainees" size="36" debounceDelay={0} />
                </div>
            </FlexRow>

            <Panel background="surface-main" cx="card m-table">
                {rows.length === 0 && <Empty>No trainees match your search.</Empty>}
                <ul className="m-list">
                    {rows.map((t) => (
                        <li key={t.id} className="m-row static trainee-line">
                            <Avatar img={avatar(t.name)} size="42" alt="" />
                            <span className="m-row-main">
                                <span className="m-row-title">{t.name}</span>
                                <Presence trainee={t} />
                            </span>
                            <span className="m-row-bar" aria-hidden="true"><ProgressBar cx="progress-slim" progress={t.progress} hideLabel /></span>
                            <span className="m-row-pct" aria-label={`${t.progress}% progress`}>{t.progress}%</span>
                            <span className="m-status"><StatusTag trainee={t} /></span>
                            <span className="m-actions">
                                <Button caption="Message" size="30" fill="outline" color="primary" onClick={() => message(t)} rawProps={{ 'aria-label': `Message ${t.name}` }} />
                            </span>
                        </li>
                    ))}
                </ul>
            </Panel>
        </div>
    );
}

/* ---------- Peer Connects ---------- */

function PeerConnects({ connects, join, message, view }) {
    const [tab, setTab] = useState('upcoming');
    const all = uniqueConnects(connects);
    const list = all.filter((c) => c.status === tab).sort((a, b) => (tab === 'upcoming' ? byWhen(a, b) : byWhen(b, a)));
    const counts = { upcoming: all.filter((c) => c.status === 'upcoming').length, completed: all.filter((c) => c.status === 'completed').length };

    return (
        <div className="stack">
            <FlexRow cx="m-toolbar" columnGap="0" rawProps={{ role: 'tablist', 'aria-label': 'Peer connects' }}>
                <TabButton caption={`Upcoming (${counts.upcoming})`} size="36" isActive={tab === 'upcoming'} onClick={() => setTab('upcoming')} />
                <TabButton caption={`Completed (${counts.completed})`} size="36" isActive={tab === 'completed'} onClick={() => setTab('completed')} />
            </FlexRow>

            <Panel background="surface-main" cx="card m-table">
                {tab === 'upcoming' && (
                    <div className="pc-head">
                        <h2 className="card-title">This Week's Peer Connects</h2>
                        <Text size="none" fontSize="12" color="secondary">
                            {list.length ? `${list.length} peer connect${list.length === 1 ? '' : 's'} on ${parseIso(list[0].date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}` : 'Nothing scheduled this week'}
                        </Text>
                    </div>
                )}
                {list.length === 0 && <Empty>{tab === 'upcoming' ? 'No upcoming peer connects.' : 'No completed peer connects yet.'}</Empty>}
                <ul className="m-list">
                    {list.map((c) => (tab === 'upcoming' ? (
                        <li key={c.id} className="m-row static pc-line">
                            <span className="m-date"><b>{shortDate(c.date)}</b>{timeLabel(c.time)}</span>
                            <Pair connect={c} />
                            <span className="m-row-main">
                                <span className="m-row-title">{c.topic}</span>
                                <span className="m-row-sub">{c.mode}</span>
                            </span>
                            <span className="m-actions">
                                <Button caption="Join" color="primary" size="30" onClick={() => join(c)} rawProps={{ 'aria-label': `Join the peer connect of ${pairNames(c)}` }} />
                                <Button caption="Message" fill="outline" color="primary" size="30" onClick={() => message(c)} rawProps={{ 'aria-label': `Message ${pairNames(c)}` }} />
                            </span>
                        </li>
                    ) : (
                        <li key={c.id} className="m-row static pc-line pc-done">
                            <span className="m-date"><b>{dayLabel(c.date)}</b>{timeLabel(c.time)} - {timeLabel(c.endTime)}</span>
                            <Pair connect={c} />
                            <span className="m-row-main">
                                <span className="m-row-title">{c.topic}</span>
                                <span className="m-row-sub">{c.summary}</span>
                            </span>
                            <span className="pc-tags">
                                <StatusIndicator size="18" fill="outline" color="success" caption="Completed" />
                                <Button caption="View" fill="outline" color="secondary" size="30" onClick={() => view(c)} rawProps={{ 'aria-label': `View details of the peer connect of ${pairNames(c)}` }} />
                            </span>
                        </li>
                    )))}
                </ul>
            </Panel>
        </div>
    );
}

/* ---------- Shell ---------- */

export function MentorApp({ onLogout }) {
    const { uuiModals } = useUuiContext();
    const [view, setView] = useState('dashboard');
    const [dark, setDark] = useState(false);
    const [prefs, setPrefs] = usePersistedState('mentor-prefs', INITIAL_PREFS);
    const [profile, setProfile] = usePersistedState('mentor-profile', INITIAL_MENTOR_PROFILE);
    const [notifications, setNotifications] = useState(MENTOR_NOTIFICATIONS);
    const [inbox, setInbox] = useState(INITIAL_MENTOR_INBOX);
    // Group chats with the two trainees of a peer connect, kept by peer connect id so reopening shows the same chat.
    const [groups, setGroups] = useState({});
    // Chat and call screens open on top of the current section; Back pops them (a call goes back to its chat).
    const [stack, setStack] = useState([]);
    const [collapsed, setCollapsed] = useState(() => {
        const narrow = typeof window !== 'undefined' && window.innerWidth <= 520;
        try {
            const saved = localStorage.getItem('mentor-sidebar-collapsed');
            return saved === null ? narrow : saved === '1';
        } catch { return narrow; }
    });
    useEffect(() => {
        try { localStorage.setItem('mentor-sidebar-collapsed', collapsed ? '1' : '0'); } catch { /* storage unavailable: fine */ }
    }, [collapsed]);
    // UUI portals modals and toasts onto <body>, so the theme class lives there.
    useLayoutEffect(() => {
        const cl = document.body.classList;
        cl.remove('uui-theme-loveship', 'uui-theme-loveship_dark');
        cl.add(dark ? 'uui-theme-loveship_dark' : 'uui-theme-loveship', 'uui-typography');
    }, [dark]);

    const upcoming = useMemo(() => uniqueConnects(PEER_CONNECTS).filter((c) => c.status === 'upcoming').sort(byWhen), []);
    const unreadNotifications = notifications.filter((n) => n.unread).length;

    // ---- chat and calls (the same screens the trainees use) ----
    const openChat = (t) => {
        setInbox((list) => list.map((c) => (c.traineeId === t.id ? { ...c, unread: 0 } : c)));
        setStack((s) => [...s, { kind: 'chat', trainee: t }]);
    };
    const openGroupChat = (c) => {
        const [x, y] = pairOf(c);
        setGroups((g) => (g[c.id] ? g : { ...g, [c.id]: [{ note: `You created a group chat with ${x.name} and ${y.name}.` }] }));
        setStack((s) => [...s, { kind: 'chat', group: c }]);
    };
    const openCall = (person, mode) => setStack((s) => [...s, { kind: 'calling', person, mode }]);
    const popScreen = () => setStack((s) => s.slice(0, -1));
    // A sent message moves its conversation to the top of the inbox and is kept for when the chat is reopened.
    const sendMessage = (id, msg) => setInbox((list) => {
        const old = list.find((c) => c.traineeId === id);
        return [{ traineeId: id, unread: 0, time: 'Just now', thread: [...(old ? old.thread : []), { me: true, text: previewOf(msg) }] }, ...list.filter((c) => c.traineeId !== id)];
    });
    const sendGroupMessage = (id, msg) => setGroups((g) => ({ ...g, [id]: [...(g[id] || []), { me: true, text: previewOf(msg) }] }));

    const openTrainee = async (t) => {
        const nextSession = upcoming.find((c) => c.a === t.id || c.b === t.id);
        const lastFeedback = INITIAL_FEEDBACK.find((f) => f.traineeId === t.id);
        const r = await uuiModals.show((p) => <TraineeModal trainee={t} nextSession={nextSession} lastFeedback={lastFeedback} {...p} />).catch(() => null);
        if (r === 'message') openChat(t);
    };

    // Join asks first (what the call is, Join meeting / Cancel); only Join meeting opens the call.
    const joinConnect = async (c) => {
        const ok = await uuiModals.show((p) => <JoinPeerModal connect={c} names={pairOf(c).map((t) => t.name)} {...p} />).catch(() => false);
        if (ok) openCall(groupOf(c), 'video');
    };
    const viewConnect = (c) => uuiModals.show((p) => <PeerDetailsModal connect={c} names={pairOf(c).map((t) => t.name)} {...p} />).catch(() => null);

    const goTo = (id) => { setStack([]); setView(id); };
    const onNav = async (id) => {
        if (id !== 'logout') { goTo(id); return; }
        const confirmed = await uuiModals.show((p) => <LogoutModal workspace="mentor" {...p} />).catch(() => false);
        if (confirmed) onLogout();
    };

    const renderNav = (item) => {
        const Icon = I[item.icon];
        const isActive = view === item.id;
        return (
            <Button
                key={item.id}
                cx={`nav-item ${isActive ? 'is-active' : ''}`}
                size="36"
                fill="none"
                color="secondary"
                icon={Icon}
                caption={item.label}
                onClick={() => onNav(item.id)}
                rawProps={{ ...(isActive && { 'aria-current': 'page' }), ...(collapsed && { title: item.label }) }}
            />
        );
    };

    let content;
    switch (view) {
        case 'trainees': content = <Trainees mentees={MENTEES} message={openChat} />; break;
        case 'peers': content = <PeerConnects connects={PEER_CONNECTS} join={joinConnect} message={openGroupChat} view={viewConnect} />; break;
        case 'settings': content = <Settings dark={dark} setDark={setDark} prefs={prefs} setPrefs={setPrefs} />; break;
        case 'profile': content = (
            <Profile
                profile={profile}
                setProfile={setProfile}
                prefs={prefs}
                user={MENTOR}
                metaLine={`${MENTOR.role} · ${MENTOR_PROGRAM.program}`}
                details={[
                    ['Name', MENTOR.name],
                    ['Employee ID', MENTOR_PROGRAM.employeeId],
                    ['Email', profile.email],
                    ['Location', profile.location],
                    ['Program', MENTOR_PROGRAM.program],
                    ['Trainees', `${MENTEES.length} assigned`],
                ]}
                note="Name, employee ID and program are managed by your program admin."
            />
        ); break;
        case 'notifications': content = <Notifications items={notifications} setItems={setNotifications} />; break;
        default: content = <MentorDashboard mentees={MENTEES} upcoming={upcoming} goTo={goTo} openTrainee={openTrainee} />;
    }

    const top = stack[stack.length - 1];
    if (top && top.kind === 'chat') {
        if (top.group) {
            const g = groupOf(top.group);
            content = (
                <PersonChat
                    key={g.id}
                    person={g}
                    thread={groups[g.id] || []}
                    me={MENTOR}
                    backLabel="Back"
                    back={popScreen}
                    call={(mode) => openCall(g, mode)}
                    onSend={(msg) => sendGroupMessage(g.id, msg)}
                />
            );
        } else {
            const person = personOf(top.trainee);
            content = (
                <PersonChat
                    key={top.trainee.id}
                    person={person}
                    thread={(inbox.find((c) => c.traineeId === top.trainee.id) || {}).thread || []}
                    me={MENTOR}
                    backLabel="Back"
                    back={popScreen}
                    call={(mode) => openCall(person, mode)}
                    onSend={(msg) => sendMessage(top.trainee.id, msg)}
                />
            );
        }
    } else if (top && top.kind === 'calling') {
        content = <Calling person={top.person} mode={top.mode} back={popScreen} />;
    }

    return (
        <div className={`shell mentor ${collapsed ? 'is-collapsed' : ''}`}>
            <aside className="sidebar" id="mentor-sidebar">
                <div className="sidebar-head">
                    <IconButton
                        cx="sidebar-toggle"
                        icon={collapsed ? I.ChevronRightIcon : I.BackIcon}
                        size="30"
                        onClick={() => setCollapsed((c) => !c)}
                        rawProps={{
                            'aria-label': collapsed ? 'Expand sidebar' : 'Collapse sidebar',
                            'aria-expanded': !collapsed,
                            'aria-controls': 'mentor-sidebar',
                            title: collapsed ? 'Expand sidebar' : 'Collapse sidebar',
                        }}
                    />
                    <div className="brand">
                        <span className="brand-logo" title={collapsed ? BRAND.name : undefined}>{BRAND.short}</span>
                        <span className="brand-text">
                            <Text size="none" fontSize="16" fontWeight="600">{BRAND.name}</Text>
                            <Text size="none" fontSize="12" color="secondary">{MENTOR_ROLE_LABEL}</Text>
                        </span>
                    </div>
                </div>
                <nav className="nav" aria-label="Mentor navigation">{MENTOR_NAV.map(renderNav)}</nav>
                <div className="nav-spacer" />
                <div className="nav-divider" />
                <nav className="nav-account" aria-label="Account">{ACCOUNT_NAV.map(renderNav)}</nav>
            </aside>

            <header className="topbar">
                <h1 className="page-title">{MENTOR_PAGE_TITLES[view]}</h1>
                <span className="topbar-spacer" />
                <span className="bell">
                    <IconButton
                        icon={I.BellIcon}
                        size="30"
                        onClick={() => onNav('notifications')}
                        rawProps={{ 'aria-label': unreadNotifications ? `Notifications, ${unreadNotifications} unread` : 'Notifications' }}
                    />
                    {unreadNotifications > 0 && <span className="bell-dot" />}
                </span>
                <div
                    className="user-chip"
                    role="button"
                    tabIndex={0}
                    onClick={() => onNav('profile')}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNav('profile'); } }}
                >
                    <span className="avatar-initials">{initials(MENTOR.name)}</span>
                    <span className="meta">
                        <Text size="none" fontSize="14" fontWeight="600">{MENTOR.name}</Text>
                        <Text size="none" fontSize="12" color="secondary">{MENTOR.role}</Text>
                        <Text size="none" fontSize="12" color="secondary"><span className={`status-dot ${prefs.availability}`} />{availabilityLabel(prefs.availability)}</Text>
                    </span>
                </div>
            </header>

            <main className="content">{content}</main>
        </div>
    );
}
