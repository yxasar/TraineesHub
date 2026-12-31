import React, { useEffect, useLayoutEffect, useState } from 'react';
import { useUuiContext } from '@epam/uui-core';
import { Button, Dropdown, DropdownMenuBody, DropdownMenuButton, IconButton, Text } from '@epam/uui';
import * as I from './icons.js';
import { initials, BRAND, USER, NAV, ACCOUNT_NAV, PAGE_TITLES, CHAT_HISTORY, MENTOR, INITIAL_INBOX, initialWeeklySession, defaultThread, INITIAL_PROFILE, INITIAL_PREFS, availabilityLabel } from './data.js';
import { LogoutModal } from './modals.jsx';
import { Dashboard, AiChat, Reminders, PersonChat, Notifications } from './screens.jsx';
import { Calling } from './call.jsx';
import { Profile, Settings } from './profile.jsx';
import { Peer } from './peer.jsx';
import { usePersistedState } from './usePersistedState.js';

export default function App({ onLogout }) {
    const { uuiModals } = useUuiContext();
    const [stack, setStack] = useState([{ id: 'dashboard' }]);
    const [dark, setDark] = useState(false);
    // Settings (saved from the Settings page) and the editable part of My Profile.
    const [prefs, setPrefs] = usePersistedState('trainee-prefs', INITIAL_PREFS);
    const [profile, setProfile] = usePersistedState('trainee-profile', INITIAL_PROFILE);
    // Sidebar width: expanded (labels) or collapsed (icons only). Remembered between visits; on a first visit
    // from a phone-width screen it starts collapsed so the page has room.
    const [collapsed, setCollapsed] = useState(() => {
        const narrow = typeof window !== 'undefined' && window.innerWidth <= 520;
        try {
            const saved = localStorage.getItem('sidebar-collapsed');
            return saved === null ? narrow : saved === '1';
        } catch { return narrow; }
    });
    useEffect(() => {
        try { localStorage.setItem('sidebar-collapsed', collapsed ? '1' : '0'); } catch { /* storage unavailable: fine */ }
    }, [collapsed]);
    // A click on a sidebar recent chat. `n` makes repeat clicks on the same chat distinct.
    const [recentReq, setRecentReq] = useState(null);
    // Conversations in the sidebar. Pinned ones are listed first; otherwise original order is kept.
    const [chats, setChats] = useState(() => CHAT_HISTORY.map((title) => ({ id: title, title, pinned: false })));
    // Title of the sidebar chat currently shown in AI Chat, so deleting it can clear the view.
    const [shownChat, setShownChat] = useState(null);
    const sortedChats = [...chats].sort((a, b) => Number(b.pinned) - Number(a.pinned));
    const togglePin = (id) => setChats((cs) => cs.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)));
    const deleteChat = (id) => {
        setChats((cs) => cs.filter((c) => c.id !== id));
        if (shownChat === id) {
            setShownChat(null);
            setRecentReq((r) => ({ clear: true, n: (r?.n ?? 0) + 1 }));
        }
    };
    const openRecent = (c) => {
        setShownChat(c.id);
        setRecentReq((r) => ({ text: c.title, n: (r?.n ?? 0) + 1 }));
    };
    // Peer Connect state lives here so it survives opening a chat (which unmounts the Peer screen).
    const [peerTab, setPeerTab] = useState('discover');
    const [session, setSession] = useState(initialWeeklySession); // this week's session, or null once cancelled
    const [inbox, setInbox] = useState(INITIAL_INBOX); // every conversation with its messages and unread count
    // UUI renders dropdowns and modals in a portal on <body>, outside this component tree,
    // so the theme class must live on <body> for them to pick up fonts, colours and shadows.
    useLayoutEffect(() => {
        const cl = document.body.classList;
        cl.remove('uui-theme-loveship', 'uui-theme-loveship_dark');
        cl.add(dark ? 'uui-theme-loveship_dark' : 'uui-theme-loveship', 'uui-typography');
    }, [dark]);
    const cur = stack[stack.length - 1];
    const go = (id, extra = {}) => setStack((s) => [...s, { id, ...extra }]);
    const root = (id, extra = {}) => setStack([{ id, ...extra }]);
    const back = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
    const openChat = (seed) => root('chat', { seed: seed || undefined });
    // The Dashboard's Mock Exam card: the exam runs inside AI Chat, not on a page of its own.
    const openMock = () => root('chat', { mock: true });
    // Opens the existing chat screen for a peer or the mentor. Their conversation (new ones are added) is
    // marked read and its messages are handed to the chat as the thread it opens with.
    const openPerson = (person) => {
        const existing = inbox.find((c) => c.personId === person.id);
        const thread = existing ? existing.thread : defaultThread();
        setInbox((list) => (existing
            ? list.map((c) => (c.personId === person.id ? { ...c, unread: 0 } : c))
            : [{ personId: person.id, unread: 0, time: 'Just now', thread }, ...list]));
        go('person', { person, thread });
    };

    // Person/calling are reached from Peer Connect, so that nav item stays selected.
    const active = cur.id === 'person' || cur.id === 'calling' ? 'peer' : cur.id;

    const onNav = async (id) => {
        if (id !== 'logout') return root(id);
        const confirmed = await uuiModals.show((p) => <LogoutModal {...p} />).catch(() => false);
        if (confirmed) { root('dashboard'); onLogout?.(); }
    };

    let view;
    switch (cur.id) {
        case 'dashboard': view = <Dashboard go={(id, extra) => root(id, extra)} openChat={openChat} openMock={openMock} />; break;
        case 'chat': view = <AiChat key={cur.mock ? 'mock' : cur.seed || 'c'} seed={cur.seed} mock={cur.mock} recentReq={recentReq} onChatClosed={() => setShownChat(null)} />; break;
        case 'reminders': view = <Reminders toasts={prefs.push} />; break;
        case 'peer': view = (
            <Peer
                tab={peerTab}
                setTab={setPeerTab}
                session={session}
                setSession={setSession}
                inbox={inbox}
                openPerson={openPerson}
                openMentor={() => openPerson(MENTOR)}
                toasts={prefs.push}
            />
        ); break;
        case 'person': view = <PersonChat person={cur.person} thread={cur.thread} back={back} call={(mode) => go('calling', { person: cur.person, mode })} />; break;
        case 'calling': view = <Calling person={cur.person} mode={cur.mode} back={back} />; break;
        case 'settings': view = <Settings dark={dark} setDark={setDark} prefs={prefs} setPrefs={setPrefs} />; break;
        case 'profile': view = <Profile profile={profile} setProfile={setProfile} prefs={prefs} />; break;
        case 'notifications': view = <Notifications />; break;
        default: view = null;
    }

    const renderNav = (item) => {
        const Icon = I[item.icon];
        const isActive = active === item.id;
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
                // When collapsed the caption is visually hidden (still read by screen readers); show it as a tooltip.
                rawProps={{ ...(isActive && { 'aria-current': 'page' }), ...(collapsed && { title: item.label }) }}
            />
        );
    };

    return (
        <div className={`shell ${collapsed ? 'is-collapsed' : ''}`}>
            <aside className="sidebar" id="app-sidebar">
                <div className="sidebar-head">
                    <IconButton
                        cx="sidebar-toggle"
                        icon={collapsed ? I.ChevronRightIcon : I.BackIcon}
                        size="30"
                        onClick={() => setCollapsed((c) => !c)}
                        rawProps={{
                            'aria-label': collapsed ? 'Expand sidebar' : 'Collapse sidebar',
                            'aria-expanded': !collapsed,
                            'aria-controls': 'app-sidebar',
                            title: collapsed ? 'Expand sidebar' : 'Collapse sidebar',
                        }}
                    />
                    <div className="brand">
                        <span className="brand-logo" title={collapsed ? BRAND.name : undefined}>{BRAND.short}</span>
                        <span className="brand-text">
                            <Text size="none" fontSize="16" fontWeight="600">{BRAND.name}</Text>
                            <Text size="none" fontSize="12" color="secondary">{BRAND.tagline}</Text>
                        </span>
                    </div>
                </div>
                <nav className="nav">{NAV.map(renderNav)}</nav>
                {/* Recent chats only exist while AI Chat is selected; unmounted everywhere else. */}
                {active === 'chat' && !collapsed && (
                    <section className="recent-chats" aria-labelledby="recent-chats-title">
                        <h2 id="recent-chats-title" className="recent-title">Recent chats</h2>
                        {sortedChats.length === 0 && <Text size="none" fontSize="14" color="secondary" cx="recent-empty">No recent chats</Text>}
                        <ul className="recent-list">
                            {sortedChats.map((c) => (
                                <li key={c.id} className="recent-row">
                                    <Button
                                        cx="nav-item recent-item"
                                        size="30"
                                        fill="none"
                                        color="secondary"
                                        caption={c.title}
                                        icon={c.pinned ? I.PinIcon : undefined}
                                        iconPosition="right"
                                        onClick={() => openRecent(c)}
                                        rawProps={{ title: c.title }}
                                    />
                                    <Dropdown
                                        placement="bottom-end"
                                        renderTarget={(props) => (
                                            <IconButton
                                                {...props}
                                                icon={I.MoreIcon}
                                                size="24"
                                                cx={`recent-more ${props.isOpen ? 'is-open' : ''}`}
                                                rawProps={{ 'aria-label': `Options for ${c.title}`, 'aria-haspopup': 'menu' }}
                                            />
                                        )}
                                        renderBody={(props) => (
                                            <DropdownMenuBody {...props}>
                                                <DropdownMenuButton
                                                    caption={c.pinned ? 'Unpin' : 'Pin'}
                                                    icon={c.pinned ? I.PinOffIcon : I.PinIcon}
                                                    onClick={() => { togglePin(c.id); props.onClose(); }}
                                                />
                                                <DropdownMenuButton
                                                    caption="Delete"
                                                    icon={I.DeleteIcon}
                                                    onClick={() => { deleteChat(c.id); props.onClose(); }}
                                                />
                                            </DropdownMenuBody>
                                        )}
                                    />
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                <div className="nav-spacer" />
                <div className="nav-divider" />
                <nav className="nav-account">{ACCOUNT_NAV.map(renderNav)}</nav>
            </aside>

            <header className="topbar">
                <h1 className="page-title">{PAGE_TITLES[cur.id] || ''}</h1>
                <span className="topbar-spacer" />
                <span className="bell">
                    <IconButton
                        icon={I.BellIcon}
                        size="30"
                        onClick={() => root('notifications')}
                        rawProps={{ 'aria-label': 'Notifications, unread' }}
                    />
                    <span className="bell-dot" />
                </span>
                <div
                    className="user-chip"
                    role="button"
                    tabIndex={0}
                    onClick={() => root('profile')}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); root('profile'); } }}
                >
                    <span className="avatar-initials">{initials(USER.name)}</span>
                    <span className="meta">
                        <Text size="none" fontSize="14" fontWeight="600">{USER.name}</Text>
                        <Text size="none" fontSize="12" color="secondary">{USER.role}</Text>
                        <Text size="none" fontSize="12" color="secondary"><span className={`status-dot ${prefs.availability}`} />{availabilityLabel(prefs.availability)}</Text>
                    </span>
                </div>
            </header>

            <main className="content">{view}</main>
        </div>
    );
}
