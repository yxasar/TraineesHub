import React, { useEffect, useRef, useState } from 'react';
import { useUuiContext } from '@epam/uui-core';
import {
    Avatar, Button, FlexCell, FlexRow, FlexSpacer, IconButton, LabeledInput, LinkButton, Panel,
    ProgressBar, SearchInput, StatusIndicator, SuccessNotification, TabButton, Text, TextArea, TextInput,
} from '@epam/uui';
import * as I from './icons.js';
import {
    avatar, USER, GREETING, STATS, FOCUS, OVERALL_PROGRESS, REMINDERS, PRIORITY_LABEL, repeatLabel, typeName, whenLabel, nextDate, nextCustomDate, AI_CARDS, AI_PLACEHOLDER,
    SUGGESTIONS, NOTIFICATIONS,
} from './data.js';
import { CreateReminderModal, NewChatModal } from './modals.jsx';
import { CameraIcon } from './call.jsx';
import { MockExamChat } from './mock.jsx';

/** Activates on Enter/Space so card-shaped targets stay keyboard reachable. */
export const clickable = (onClick) => ({
    role: 'button',
    tabIndex: 0,
    onClick,
    onKeyDown: (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); }
    },
});

/** 120px ring with a value sweep — the Figma "Learning Progress" dial. */
function ProgressRing({ value, size = 120, stroke = 10 }) {
    const r = (size - stroke) / 2;
    const circumference = 2 * Math.PI * r;
    return (
        <div className="ring-wrap" style={{ width: size, height: size }}>
            <svg width={size} height={size} role="img" aria-label={`${value}% complete`}>
                <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} />
                <circle
                    className="ring-value"
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - value / 100)}
                />
            </svg>
            <div className="ring-label">{value}%</div>
        </div>
    );
}

function ReminderRow({ reminder }) {
    return (
        <div className="reminder-row">
            <span className={`dot ${reminder.priority}`} />
            <div className="reminder-main">
                <Text size="none" fontSize="14" fontWeight="600">{reminder.title}</Text>
                <Text size="none" fontSize="12" color="secondary">{whenLabel(reminder)}</Text>
            </div>
            <Text size="none" fontSize="12" color="secondary">{PRIORITY_LABEL[reminder.priority]}</Text>
        </div>
    );
}

export function Dashboard({ go, openChat, openMock }) {
    const [q, setQ] = useState('');
    const upcoming = REMINDERS.filter((r) => r.status === 'upcoming').slice(0, 2);
    const ask = () => openChat(q.trim() || undefined);

    return (
        <div className="stack">
            <div className="greeting">
                <h2>{GREETING.title}</h2>
                <Text size="none" fontSize="14" color="secondary">{GREETING.subtitle}</Text>
            </div>

            <div className="grid4">
                {STATS.map((s) => (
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

            <div className="grid2">
                <Panel background="surface-main" cx="card">
                    <h4>Learning Progress</h4>
                    <div className="progress-body">
                        <ProgressRing value={OVERALL_PROGRESS} />
                        <div className="progress-side">
                            <Text size="none" fontSize="12" color="secondary">{FOCUS.label}</Text>
                            <Text size="none" fontSize="16" fontWeight="600">{FOCUS.topic}</Text>
                            <FlexRow cx="focus-meta" columnGap="12">
                                <Text size="none" fontSize="12" color="secondary">{FOCUS.topic} progress</Text>
                                <FlexSpacer />
                                <Text size="none" fontSize="12" color="secondary">{FOCUS.progress}%</Text>
                            </FlexRow>
                            <ProgressBar cx="progress-track" progress={FOCUS.progress} hideLabel rawProps={{ 'aria-hidden': true }} />
                        </div>
                    </div>
                    <FlexSpacer />
                    <FlexRow cx="card-foot">
                        <Button
                            caption="View Roadmap"
                            color="primary"
                            size="30"
                            onClick={() => openChat(`Build a learning roadmap for ${FOCUS.topic}`)}
                        />
                    </FlexRow>
                </Panel>

                <Panel background="surface-main" cx="card">
                    <FlexRow cx="card-head">
                        <h4>Upcoming Reminders</h4>
                        <FlexSpacer />
                        <LinkButton caption="View All" size="30" onClick={() => go('reminders')} />
                    </FlexRow>
                    {upcoming.map((r) => <ReminderRow key={r.id} reminder={r} />)}
                </Panel>
            </div>

            <Panel background="surface-main" cx="card">
                <h4>AI Assistant</h4>
                <FlexRow columnGap="12">
                    <FlexCell grow={1}>
                        <label className="sr-only" htmlFor="ai-assistant-ask">{AI_PLACEHOLDER}</label>
                        <TextInput
                            id="ai-assistant-ask"
                            value={q}
                            onValueChange={setQ}
                            onKeyDown={(e) => e.key === 'Enter' && ask()}
                            placeholder={AI_PLACEHOLDER}
                            size="42"
                            
                        />
                    </FlexCell>
                    <Button caption="Send" color="primary" size="30" onClick={ask} />
                </FlexRow>
                <div className="grid2-even ai-cards">
                    {AI_CARDS.map((c) => (
                        <div
                            key={c.id}
                            className="ai-card"
                            {...clickable(() => (c.target === 'mock' ? openMock() : openChat(c.seed)))}
                        >
                            <div className="ai-card-main">
                                <Text size="none" fontSize="14" fontWeight="600">{c.title}</Text>
                                <Text size="none" fontSize="12" color="secondary">{c.desc}</Text>
                            </div>
                            <span className="ai-card-arrow"><I.ArrowRightIcon /></span>
                        </div>
                    ))}
                </div>
            </Panel>
        </div>
    );
}

const REPLIES = [
    'Here is a quick explanation. Let me know if you want an example.',
    'Good question. Start with the basics and then try a small exercise.',
    'Sure. I can also create a practice set for this topic.',
];

export function AiChat({ seed, clearSeed, recentReq, onChatClosed, mock }) {
    const { uuiModals } = useUuiContext();
    const initial = seed ? [{ me: true, text: seed }, { me: false, text: REPLIES[0] }] : [];
    const [msgs, setMsgs] = useState(initial);
    const [opened, setOpened] = useState(!!seed);
    const [text, setText] = useState('');
    // Opened from the Dashboard's Mock Exam card: the exam runs as a conversation in this same chat screen.
    const [examMode, setExamMode] = useState(!!mock);

    // Recent chats now live in the sidebar. Ignore any request made before this mount,
    // so returning to AI Chat doesn't replay the last click.
    const handled = useRef(recentReq?.n ?? 0);
    useEffect(() => {
        if (!recentReq || recentReq.n === handled.current) return;
        handled.current = recentReq.n;
        setExamMode(false); // opening a recent chat leaves the exam
        if (recentReq.clear) { setOpened(false); setMsgs([]); return; }
        setOpened(true);
        setMsgs([{ me: true, text: recentReq.text }, { me: false, text: REPLIES[1] }]);
    }, [recentReq]);

    const send = (t) => {
        const v = (t ?? text).trim();
        if (!v) return;
        setOpened(true);
        setMsgs((m) => [...m, { me: true, text: v }, { me: false, text: REPLIES[m.length % REPLIES.length] }]);
        setText('');
    };

    const newChat = async () => {
        const res = await uuiModals.show((p) => <NewChatModal {...p} />).catch(() => null);
        if (res === null) return;
        setMsgs([]);
        setOpened(false);
        onChatClosed?.();
        if (res && res.trim()) send(res);
    };

    if (examMode) return <MockExamChat onExit={() => setExamMode(false)} />;

    return (
        <div className="chat-wrap">
            <div className="chat-main">
                <FlexRow columnGap="12">
                    {opened
                        ? <Button icon={I.BackIcon} caption="Back" fill="none" color="secondary" onClick={() => { setOpened(false); setMsgs([]); clearSeed?.(); onChatClosed?.(); }} />
                        : <span />}
                    <FlexSpacer />
                    <Button icon={I.ShareIcon} caption="Share" fill="outline" color="secondary" onClick={() => navigator.clipboard?.writeText(window.location.href)} />
                    <Button caption="New chat" color="primary" icon={I.AddIcon} onClick={newChat} />
                </FlexRow>

                <div className="messages">
                    {msgs.length === 0 && (
                        <div style={{ margin: 'auto', textAlign: 'center' }}>
                            <Text size="none" fontSize="24">How can I help you?</Text>
                        </div>
                    )}
                    {msgs.map((m, i) => (
                        <div key={i} className={`msg-row ${m.me ? 'me' : ''}`}>
                            {!m.me && <Avatar img={avatar('Trainees AI')} size="36" alt="AI" />}
                            <div className={`bubble ${m.me ? 'me' : ''}`}><Text size="none" fontSize="14">{m.text}</Text></div>
                            {m.me && <Avatar img={avatar(USER.name)} size="36" alt="me" />}
                        </div>
                    ))}
                </div>

                <div className="chips">
                    {SUGGESTIONS.map((s) => <Button key={s} caption={s} fill="outline" color="secondary" size="30" onClick={() => send(s)} />)}
                </div>

                <FlexRow columnGap="12">
                    <FlexCell grow={1}>
                        <label className="sr-only" htmlFor="ai-chat-message">Type your message</label>
                        <TextInput id="ai-chat-message" value={text} onValueChange={setText} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Type your message..." size="42" />
                    </FlexCell>
                    <Button icon={I.SendIcon} caption="Send" color="primary" size="42" onClick={() => send()} />
                </FlexRow>
            </div>
        </div>
    );
}

export function Reminders({ toasts = true }) {
    const { uuiModals, uuiNotifications } = useUuiContext();
    const [tab, setTab] = useState('all');
    const [q, setQ] = useState('');
    const [items, setItems] = useState(REMINDERS);
    const list = items.filter((r) => (tab === 'all' || r.status === tab) && r.title.toLowerCase().includes(q.toLowerCase()));

    const create = async () => {
        const r = await uuiModals.show((p) => <CreateReminderModal {...p} />).catch(() => null);
        if (!r) return;
        setItems((x) => [{ id: Date.now(), ...r, ...(r.repeat === 'custom' && { repeatsLeft: r.repeatCount }), status: 'upcoming' }, ...x]);
        if (!toasts) return;
        uuiNotifications
            .show((p) => <SuccessNotification {...p}><Text size="none" fontSize="14">Reminder "{r.title}" created</Text></SuccessNotification>, { duration: 3 })
            .catch(() => {});
    };

    // Completing a repeating reminder also schedules its next occurrence. A Custom repeat moves to the next chosen
    // weekday and counts down its remaining repeats; the one after the last repeat is not scheduled.
    const markDone = (r) => {
        const nextId = Date.now();
        setItems((x) => {
            const done = x.map((i) => (i.id === r.id ? { ...i, status: 'completed' } : i));
            let next = null;
            if (r.repeat === 'custom') {
                const date = r.repeatsLeft > 0 ? nextCustomDate(r.date, r.repeatDays) : null;
                if (date) next = { ...r, id: nextId, date, repeatsLeft: r.repeatsLeft - 1, status: 'upcoming' };
            } else if (r.repeat !== 'none') {
                next = { ...r, id: nextId, date: nextDate(r.date, r.repeat), status: 'upcoming' };
            }
            return next ? [next, ...done] : done;
        });
    };

    return (
        <div className="stack">
            <FlexRow columnGap="12">
                <FlexCell grow={1}>
                    <label className="sr-only" htmlFor="reminders-search">Search for the reminders</label>
                    <SearchInput id="reminders-search" value={q} onValueChange={setQ} placeholder="Search for the reminders" size="42" />
                </FlexCell>
                <Button caption="Create Reminder" color="primary" icon={I.AddIcon} size="42" onClick={create} />
            </FlexRow>

            <FlexRow columnGap="0" rawProps={{ role: 'tablist', 'aria-label': 'Filter reminders' }}>
                {[['all', 'All'], ['upcoming', 'Upcoming'], ['completed', 'Completed']].map(([id, l]) => (
                    <TabButton key={id} caption={l} size="36" isActive={tab === id} onClick={() => setTab(id)} />
                ))}
            </FlexRow>

            {list.map((r) => (
                <Panel background="surface-main" cx="card card-row" key={r.id}>
                    <FlexRow columnGap="12">
                        <span className={`dot ${r.priority}`} />
                        <FlexCell grow={1}>
                            <Text size="none" fontSize="14" fontWeight="600">{r.title}</Text>
                            <Text size="none" fontSize="12" color="secondary">
                                {[whenLabel(r), PRIORITY_LABEL[r.priority], typeName(r.type), repeatLabel(r)].filter(Boolean).join(' · ')}
                            </Text>
                            {r.description && <Text size="none" fontSize="12" color="secondary" cx="reminder-desc">{r.description}</Text>}
                        </FlexCell>
                        <StatusIndicator
                            size="18"
                            fill="outline"
                            color={r.status === 'completed' ? 'success' : 'info'}
                            caption={r.status === 'completed' ? 'Completed' : 'Upcoming'}
                        />
                        {r.status === 'upcoming' && (
                            <Button
                                caption="Mark done"
                                fill="outline"
                                color="secondary"
                                size="30"
                                onClick={() => markDone(r)}
                            />
                        )}
                    </FlexRow>
                </Panel>
            ))}
        </div>
    );
}

const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const fileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/** A file shared in a message: images show a thumbnail, everything else a file chip. Both open / download the file. */
function SharedFile({ file }) {
    const isImage = file.type.startsWith('image/');
    return (
        <a className="shared-file" href={file.url} download={file.name} target="_blank" rel="noreferrer">
            {isImage
                ? <img src={file.url} alt={file.name} />
                : <span className="shared-file-icon"><I.AttachIcon /></span>}
            <span className="shared-file-text">
                <span className="shared-file-name">{file.name}</span>
                <span className="shared-file-size">{fileSize(file.size)}</span>
            </span>
        </a>
    );
}

// `thread` is the conversation to open with (from the Messages inbox); without it the chat opens as it always did.
// `call('voice' | 'video')` starts a call with this person.
/**
 * One-to-one chat with voice / video call buttons and file attachments. Trainees use it from Peer Connect; the
 * Mentor workspace reuses it, passing its own `me` (shown beside sent messages), `backLabel` and `onSend`.
 */
export function PersonChat({ person, back, call, thread, me = USER, backLabel = 'Back to Peer Connect', onSend }) {
    const [msgs, setMsgs] = useState(thread ?? [
        { me: false, text: `Hi ${USER.name.split(' ')[0]}, ready for the Java session?` },
        { me: true, text: 'Yes, starting in 5 minutes.' },
    ]);
    // A group chat (the mentor's peer connect chat) passes person.members; incoming messages then name their sender.
    const group = Array.isArray(person.members);
    const [text, setText] = useState('');
    // Files chosen but not sent yet, and the object URLs made for them (released when the chat closes).
    const [pending, setPending] = useState([]);
    const [attachError, setAttachError] = useState('');
    const picker = useRef(null);
    const urls = useRef([]);
    useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

    const pick = (e) => {
        const chosen = Array.from(e.target.files || []);
        e.target.value = ''; // lets the same file be chosen again later
        const accepted = [];
        let error = '';
        chosen.forEach((f) => {
            if (f.size > MAX_FILE_BYTES) error = `${f.name} is larger than ${fileSize(MAX_FILE_BYTES)}.`;
            else if (pending.length + accepted.length >= MAX_FILES) error = `You can attach up to ${MAX_FILES} files per message.`;
            else {
                const url = URL.createObjectURL(f);
                urls.current.push(url);
                accepted.push({ id: `${f.name}-${f.size}-${urls.current.length}`, name: f.name, size: f.size, type: f.type || 'application/octet-stream', url });
            }
        });
        setAttachError(error);
        if (accepted.length) setPending((p) => [...p, ...accepted]);
    };
    const unattach = (id) => { setPending((p) => p.filter((f) => f.id !== id)); setAttachError(''); };

    const canSend = text.trim() || pending.length > 0;
    const send = () => {
        if (!canSend) return;
        const sent = { me: true, text: text.trim(), ...(pending.length && { files: pending }) };
        setMsgs((m) => [...m, sent]);
        onSend?.(sent);
        setText('');
        setPending([]);
        setAttachError('');
    };

    return (
        <div className="chat-main" style={{ height: 'calc(100vh - 132px)' }}>
            <Panel background="surface-main" cx="card card-compact">
                <FlexRow columnGap="12" cx="chat-head">
                    <IconButton icon={I.BackIcon} size="30" onClick={back} rawProps={{ 'aria-label': backLabel }} />
                    {group
                        ? <span className="chat-avatars">{person.members.map((n) => <Avatar key={n} img={avatar(n)} size="36" alt="" />)}</span>
                        : <Avatar img={avatar(person.name)} size="42" alt={person.name} />}
                    <FlexCell grow={1}>
                        <Text size="none" fontSize="14" fontWeight="600">{person.name}</Text>
                        {group
                            ? <Text size="none" fontSize="12" color="secondary">Group chat · {person.members.length + 1} people</Text>
                            : <StatusIndicator size="18" color={person.online ? 'success' : 'neutral'} caption={person.online ? 'Available' : 'Offline'} />}
                    </FlexCell>
                    <Button icon={I.PhoneIcon} caption="Voice call" fill="outline" color="primary" size="30" onClick={() => call('voice')} rawProps={{ 'aria-label': `Voice call ${person.name}` }} />
                    <Button icon={CameraIcon} caption="Video call" fill="outline" color="primary" size="30" onClick={() => call('video')} rawProps={{ 'aria-label': `Video call ${person.name}` }} />
                </FlexRow>
            </Panel>

            <div className="messages">
                {msgs.map((m, i) => (m.note ? (
                    <div key={i} className="msg-note"><Text size="none" fontSize="12" color="secondary">{m.note}</Text></div>
                ) : (
                    <div key={i} className={`msg-row ${m.me ? 'me' : ''}`}>
                        {!m.me && <Avatar img={avatar(m.from || person.name)} size="30" alt="" />}
                        <div className={`bubble ${m.me ? 'me' : ''}`}>
                            {group && !m.me && m.from && <Text size="none" fontSize="12" fontWeight="600" color="secondary" cx="bubble-from">{m.from}</Text>}
                            {m.text && <Text size="none" fontSize="14">{m.text}</Text>}
                            {m.files && <div className="shared-files">{m.files.map((f) => <SharedFile key={f.id} file={f} />)}</div>}
                        </div>
                        {m.me && <Avatar img={avatar(me.name)} size="30" alt="" />}
                    </div>
                )))}
            </div>

            {(pending.length > 0 || attachError) && (
                <div className="attach-tray">
                    {attachError && <Text size="none" fontSize="12" color="critical" rawProps={{ role: 'alert' }}>{attachError}</Text>}
                    <div className="attach-pending">
                        {pending.map((f) => (
                            <div className="shared-file pending-file" key={f.id}>
                                {f.type.startsWith('image/') ? <img src={f.url} alt="" /> : <span className="shared-file-icon"><I.AttachIcon /></span>}
                                <span className="shared-file-text">
                                    <span className="shared-file-name">{f.name}</span>
                                    <span className="shared-file-size">{fileSize(f.size)}</span>
                                </span>
                                <IconButton icon={I.CloseIcon} size="24" onClick={() => unattach(f.id)} rawProps={{ 'aria-label': `Remove ${f.name}` }} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <FlexRow columnGap="12">
                <FlexCell grow={1}>
                    <label className="sr-only" htmlFor="peer-message">Type a message</label>
                    <TextInput id="peer-message" value={text} onValueChange={setText} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Type a message..." size="42" />
                </FlexCell>
                <input ref={picker} type="file" multiple hidden aria-label="Choose files to attach" onChange={pick} />
                <IconButton icon={I.AttachIcon} size="36" onClick={() => picker.current?.click()} rawProps={{ 'aria-label': 'Attach files', title: 'Attach files' }} />
                <Button icon={I.SendIcon} caption="Send" color="primary" size="42" onClick={send} />
            </FlexRow>
        </div>
    );
}

/** Notifications. The Mentor workspace passes its own `items` / `setItems`; the trainee app keeps the built-in list. */
export function Notifications({ items: given, setItems: setGiven }) {
    const [own, setOwn] = useState(NOTIFICATIONS);
    const items = given ?? own;
    const setItems = setGiven ?? setOwn;
    return (
        <div className="stack">
            <FlexRow columnGap="12">
                <FlexSpacer />
                <Button
                    caption="Mark all as read"
                    fill="outline"
                    color="secondary"
                    icon={I.CheckIcon}
                    onClick={() => setItems((x) => x.map((i) => ({ ...i, unread: false })))}
                />
            </FlexRow>
            {items.map((n) => (
                <Panel background="surface-main" cx="card card-row" key={n.id}>
                    <FlexRow columnGap="12">
                        {n.unread ? <span className="unread" /> : <span style={{ width: 8, flex: 'none' }} />}
                        <FlexCell grow={1}>
                            <Text size="none" fontSize="14" fontWeight={n.unread ? '600' : '400'}>{n.text}</Text>
                            <Text size="none" fontSize="12" color="secondary">{n.time}</Text>
                        </FlexCell>
                    </FlexRow>
                </Panel>
            ))}
        </div>
    );
}
