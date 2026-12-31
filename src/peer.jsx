import React, { useState } from 'react';
import { useUuiContext } from '@epam/uui-core';
import {
    Avatar, Button, CountIndicator, Dropdown, DropdownContainer, FlexCell, FlexRow, FlexSpacer, Panel, SearchInput,
    StatusIndicator, SuccessNotification, TabButton, Tag, Text,
} from '@epam/uui';
import * as I from './icons.js';
import { avatar, PEOPLE, MENTOR, SESSION_HISTORY, personById, whenLabel, dateLabel, timeLabel } from './data.js';
import { SchedulePeerModal, ViewSessionModal, CancelSessionModal, HistorySessionModal } from './modals.jsx';

const TABS = [
    ['discover', 'Discover'],
    ['sessions', 'Peer Sessions'],
    ['history', 'Peer History'],
    ['messages', 'Messages'],
];

const Availability = ({ online }) => (
    <StatusIndicator size="18" color={online ? 'success' : 'neutral'} caption={online ? 'Available' : 'Offline'} />
);

/** Avatar + the profile details shown for a person in Discover and Peer Sessions. */
function PersonSummary({ person, children }) {
    return (
        <>
            <Avatar img={avatar(person.name)} size="48" alt="" />
            <FlexCell grow={1}>
                <Text size="none" fontSize="14" fontWeight="600">{person.name}</Text>
                <Text size="none" fontSize="12" color="secondary">{person.role}</Text>
                <FlexRow columnGap="6" rowGap="6" cx="skill-tags">
                    {person.skills.map((s) => <Tag key={s} caption={s} size="24" />)}
                </FlexRow>
                <Availability online={person.online} />
                {children}
            </FlexCell>
        </>
    );
}

const Empty = ({ children }) => <Text size="none" fontSize="14" color="secondary" cx="peer-empty">{children}</Text>;

/** Compact mentor name. Hover (or keyboard focus) shows a popup with name, availability and a Message option. */
function MentorChip({ openMentor }) {
    return (
        <Dropdown
            openOnHover
            openOnFocus
            closeOnMouseLeave="boundary"
            openDelay={100}
            closeDelay={150}
            placement="bottom-end"
            renderTarget={(props) => (
                <Button
                    {...props}
                    fill="none"
                    color="secondary"
                    size="30"
                    cx="mentor-chip"
                    // The popup lives in a portal that Tab cannot reach, so Enter / Space (a click with detail 0) on the
                    // focused name opens the mentor chat directly. A real mouse click does nothing extra.
                    onClick={(e) => { if (e.detail === 0) openMentor(); }}
                    caption={(
                        <span className="mentor-chip-label">
                            <Avatar img={avatar(MENTOR.name)} size="18" alt="" />
                            <span>Mentor: {MENTOR.name}</span>
                        </span>
                    )}
                />
            )}
            renderBody={(props) => (
                <DropdownContainer {...props} focusLock={false} vPadding="18" padding="18">
                    <FlexRow columnGap="12">
                        <Avatar img={avatar(MENTOR.name)} size="42" alt="" />
                        <FlexCell grow={1} minWidth={160}>
                            <Text size="none" fontSize="14" fontWeight="600">{MENTOR.name}</Text>
                            <Text size="none" fontSize="12" color="secondary">{MENTOR.role}</Text>
                            <Availability online={MENTOR.online} />
                        </FlexCell>
                    </FlexRow>
                    <FlexRow vPadding="12">
                        <Button
                            caption="Message"
                            color="primary"
                            fill="outline"
                            size="30"
                            cx="mentor-popup-action"
                            onClick={() => { props.onClose(); openMentor(); }}
                            rawProps={{ 'aria-label': `Message ${MENTOR.name}` }}
                        />
                    </FlexRow>
                </DropdownContainer>
            )}
        />
    );
}

/**
 * Peer Connect. Tab, this week's session and the inbox live in App so they survive opening a chat and coming
 * back. Opening a chat reuses the existing PersonChat / Calling screens through `openPerson`.
 */
export function Peer({ tab, setTab, session, setSession, inbox, openPerson, openMentor, toasts = true }) {
    const { uuiModals, uuiNotifications } = useUuiContext();
    const [q, setQ] = useState('');
    const term = q.trim().toLowerCase();
    const matches = (p) => p.name.toLowerCase().includes(term);

    const notify = (text) => toasts && uuiNotifications
        .show((p) => <SuccessNotification {...p}><Text size="none" fontSize="14">{text}</Text></SuccessNotification>, { duration: 3 })
        .catch(() => {});

    // ---- this week's session: schedule / view / reschedule / cancel ----
    const schedule = async () => {
        const replaces = session ? personById(session.peerId).name : undefined;
        const r = await uuiModals.show((p) => <SchedulePeerModal {...p} replaces={replaces} />).catch(() => null);
        if (!r) return;
        setSession({ ...r, recurring: false });
        setTab('sessions');
        notify(`Session with ${personById(r.peerId).name} scheduled for ${whenLabel(r)}`);
    };

    const reschedule = async () => {
        const r = await uuiModals.show((p) => <SchedulePeerModal {...p} session={session} />).catch(() => null);
        if (!r) return;
        setSession((s) => ({ ...s, ...r }));
        notify(`Session with ${personById(session.peerId).name} moved to ${whenLabel(r)}`);
    };

    const cancel = async () => {
        const ok = await uuiModals.show((p) => <CancelSessionModal {...p} session={session} />).catch(() => false);
        if (!ok) return;
        setSession(null);
        notify(`Session with ${personById(session.peerId).name} cancelled`);
    };

    // View closes with 'reschedule' / 'cancel' when the user picks one of those from inside it.
    const view = async () => {
        const next = await uuiModals.show((p) => <ViewSessionModal {...p} session={session} />).catch(() => null);
        if (next === 'reschedule') reschedule();
        else if (next === 'cancel') cancel();
    };

    const viewHistory = (entry) => uuiModals.show((p) => <HistorySessionModal {...p} entry={entry} />).catch(() => {});

    // Message from Peer Sessions lands in the Messages tab, so Back from the chat returns there.
    const messageFromSessions = (person) => {
        setTab('messages');
        openPerson(person);
    };

    const messageButton = (person, onClick) => (
        <Button
            caption="Message"
            color="primary"
            fill="outline"
            size="30"
            onClick={onClick}
            rawProps={{ 'aria-label': `Message ${person.name}` }}
        />
    );

    // ---- Discover ----
    const discover = (
        <>
            {PEOPLE.filter(matches).map((p) => (
                <Panel key={p.id} background="surface-main" cx="card card-row">
                    <FlexRow columnGap="12">
                        <PersonSummary person={p} />
                        {messageButton(p, () => openPerson(p))}
                    </FlexRow>
                </Panel>
            ))}
            {!PEOPLE.some(matches) && <Empty>No people match your search.</Empty>}
        </>
    );

    // ---- Peer Sessions: only this week's session, with its actions under the Message button ----
    const peer = session && personById(session.peerId);
    let sessionBody;
    if (!session) {
        sessionBody = <Empty>You have no session this week. Use &quot;Schedule meeting&quot; to book one.</Empty>;
    } else if (!matches(peer)) {
        sessionBody = <Empty>No session matches your search.</Empty>;
    } else {
        sessionBody = (
            <Panel background="surface-main" cx="card card-row">
                <FlexRow columnGap="12" alignItems="start">
                    <PersonSummary person={peer}>
                        <Text size="none" fontSize="12" color="secondary" cx="session-topic">{session.description}</Text>
                    </PersonSummary>
                    <div className="session-when">
                        <Text size="none" fontSize="14" fontWeight="600">{dateLabel(session.date, { weekday: true })}</Text>
                        <Text size="none" fontSize="12" color="secondary">{timeLabel(session.time)}{session.recurring ? ' · Weekly' : ''}</Text>
                    </div>
                    <div className="session-actions">
                        {messageButton(peer, () => messageFromSessions(peer))}
                        <Button caption="View" fill="outline" color="secondary" size="30" onClick={view} rawProps={{ 'aria-label': `View session with ${peer.name}` }} />
                        <Button caption="Reschedule" fill="outline" color="secondary" size="30" onClick={reschedule} rawProps={{ 'aria-label': `Reschedule session with ${peer.name}` }} />
                        <Button caption="Cancel" fill="outline" color="critical" size="30" onClick={cancel} rawProps={{ 'aria-label': `Cancel session with ${peer.name}` }} />
                    </div>
                </FlexRow>
            </Panel>
        );
    }
    const peerSessions = (
        <>
            <h3 className="section-title">This week&apos;s session</h3>
            {sessionBody}
        </>
    );

    // ---- Peer History: each row opens the full session details ----
    const history = SESSION_HISTORY.filter((h) => matches(personById(h.peerId)));
    const peerHistory = (
        <>
            {history.map((h) => {
                const p = personById(h.peerId);
                return (
                    <Panel
                        key={h.id}
                        background="surface-main"
                        cx="card card-row session-row"
                        onClick={() => viewHistory(h)}
                        rawProps={{
                            role: 'button',
                            tabIndex: 0,
                            onKeyDown: (e) => {
                                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); viewHistory(h); }
                            },
                        }}
                    >
                        <FlexRow columnGap="12">
                            <Avatar img={avatar(p.name)} size="48" alt="" />
                            <FlexCell grow={1}>
                                <Text size="none" fontSize="14" fontWeight="600">{p.name}</Text>
                                <Text size="none" fontSize="12" color="secondary">{h.topic}</Text>
                            </FlexCell>
                            <div className="session-when">
                                <Text size="none" fontSize="14">{dateLabel(h.date)}</Text>
                                <Text size="none" fontSize="12" color="secondary">{timeLabel(h.time)}</Text>
                            </div>
                            <StatusIndicator size="18" fill="outline" color="success" caption="Completed" />
                        </FlexRow>
                    </Panel>
                );
            })}
            {history.length === 0 && <Empty>No sessions match your search.</Empty>}
        </>
    );

    // ---- Messages: every conversation, with its latest message, time and unread count ----
    const conversations = inbox
        .map((c) => ({ ...c, person: personById(c.personId) }))
        .filter((c) => c.person && (matches(c.person) || c.thread.some((m) => m.text.toLowerCase().includes(term))));
    const unreadTotal = inbox.reduce((sum, c) => sum + c.unread, 0);
    const messages = (
        <>
            <Text size="none" fontSize="12" color="secondary">
                {unreadTotal ? `${unreadTotal} unread message${unreadTotal === 1 ? '' : 's'}` : 'No unread messages'} in {inbox.length} conversation{inbox.length === 1 ? '' : 's'}
            </Text>
            {conversations.map((c) => {
                const last = c.thread[c.thread.length - 1];
                return (
                    <Panel key={c.personId} background="surface-main" cx="card card-row">
                        <FlexRow columnGap="12">
                            <Avatar img={avatar(c.person.name)} size="48" alt="" />
                            <FlexCell grow={1}>
                                <Text size="none" fontSize="14" fontWeight="600">{c.person.name}</Text>
                                <Text size="none" fontSize="12" color={c.unread ? 'primary' : 'secondary'} fontWeight={c.unread ? '600' : '400'} cx="message-preview">
                                    {last.me ? 'You: ' : ''}{last.text}
                                </Text>
                            </FlexCell>
                            <div className="session-when">
                                <Text size="none" fontSize="12" color="secondary">{c.time}</Text>
                                {c.unread > 0 && (
                                    <>
                                        <CountIndicator caption={String(c.unread)} color="info" size="18" />
                                        <span className="sr-only">unread messages</span>
                                    </>
                                )}
                            </div>
                            {messageButton(c.person, () => openPerson(c.person))}
                        </FlexRow>
                    </Panel>
                );
            })}
            {conversations.length === 0 && <Empty>No conversations match your search.</Empty>}
        </>
    );

    const content = { discover, sessions: peerSessions, history: peerHistory, messages }[tab];

    return (
        <div className="stack">
            <FlexRow columnGap="12">
                <FlexCell grow={1}>
                    <label className="sr-only" htmlFor="peer-search">Search for people</label>
                    <SearchInput id="peer-search" value={q} onValueChange={setQ} placeholder="Search for people" size="42" />
                </FlexCell>
                <Button caption="Schedule meeting" color="primary" icon={I.CalendarIcon} size="42" onClick={schedule} />
            </FlexRow>

            {/* Tabs on the left; on Discover the compact mentor name sits at the right, directly under the button. */}
            <FlexRow columnGap="12">
                <FlexRow columnGap="0" rawProps={{ role: 'tablist', 'aria-label': 'Peer Connect sections' }}>
                    {TABS.map(([id, label]) => (
                        <TabButton key={id} caption={label} size="36" isActive={tab === id} onClick={() => setTab(id)} />
                    ))}
                </FlexRow>
                <FlexSpacer />
                {tab === 'discover' && <MentorChip openMentor={openMentor} />}
            </FlexRow>

            {content}
        </div>
    );
}
