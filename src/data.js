export const avatar = (name) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}&radius=50&backgroundColor=b6e3f4`;

export const initials = (name) => name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

export const BRAND = { short: 'TH', name: 'Trainees Hub', tagline: 'Trainee workspace' };

export const USER = { name: 'Ibrahim Yasar', role: 'Trainee', status: 'Available' };

// Sidebar matches the Figma frame: four primary items, then a divider and the account group.
export const NAV = [
    { id: 'dashboard', label: 'Dashboard', icon: 'HomeIcon' },
    { id: 'chat', label: 'AI Chat', icon: 'AiIcon' },
    { id: 'reminders', label: 'Reminders', icon: 'ClockIcon' },
    { id: 'peer', label: 'Peer Connect', icon: 'ChatIcon' },
];

export const ACCOUNT_NAV = [
    { id: 'settings', label: 'Settings', icon: 'SettingsIcon' },
    { id: 'profile', label: 'My Profile', icon: 'ProfileIcon' },
    { id: 'logout', label: 'Logout', icon: 'LogoutIcon' },
];

export const PAGE_TITLES = {
    dashboard: 'Dashboard',
    chat: 'AI Chat',
    reminders: 'Reminders',
    peer: 'Peer Connect',
    person: 'Peer Connect',
    calling: 'Peer Connect',
    settings: 'Settings',
    profile: 'My Profile',
    notifications: 'Notifications',
};

export const GREETING = {
    title: 'Welcome back, Ibrahim',
    subtitle: 'Continue your learning journey and get closer to your career goals.',
};

// Overall learning progress, shown both in the stat card and the progress ring.
export const OVERALL_PROGRESS = 65;

export const STATS = [
    { id: 'progress', label: 'Learning Progress', value: `${OVERALL_PROGRESS}%`, progress: OVERALL_PROGRESS },
    { id: 'tasks', label: 'Completed Tasks', value: '12 / 20', caption: 'Learning tasks completed' },
    { id: 'reminders', label: 'Pending Reminders', value: '3', caption: 'Due in the next 7 days' },
    { id: 'peers', label: 'Peer Connections', value: '8', caption: 'Connected trainees' },
];

export const FOCUS = { label: 'Current learning focus', topic: 'Spring Boot', progress: 60 };

// A reminder: date is ISO (YYYY-MM-DD), time is 24h HH:mm. Display text is derived, see whenLabel().
export const REMINDERS = [
    { id: 1, title: 'Prepare for Java Interview', description: 'Revise collections, streams and common HR questions.', type: 'interview', date: '2026-12-26', time: '10:00', priority: 'high', repeat: 'none', status: 'upcoming' },
    { id: 2, title: 'Complete Spring Boot Module', description: '', type: 'task', date: '2026-12-27', time: '18:00', priority: 'medium', repeat: 'none', status: 'upcoming' },
    { id: 3, title: 'DSA practice set 4', description: '', type: 'study', date: '2026-12-29', time: '09:30', priority: 'low', repeat: 'weekly', status: 'upcoming' },
    { id: 4, title: 'Weekly progress review', description: '', type: 'meeting', date: '2026-12-22', time: '16:00', priority: 'medium', repeat: 'weekly', status: 'completed' },
    { id: 5, title: 'SQL quiz', description: '', type: 'exam', date: '2026-12-19', time: '14:00', priority: 'low', repeat: 'none', status: 'completed' },
];

// Options for the Create Reminder form.
export const REMINDER_TYPES = [
    { id: 'task', name: 'Learning task' },
    { id: 'assignment', name: 'Assignment' },
    { id: 'study', name: 'Study session' },
    { id: 'exam', name: 'Exam / Quiz' },
    { id: 'interview', name: 'Interview' },
    { id: 'meeting', name: 'Meeting' },
    { id: 'personal', name: 'Personal' },
];
export const PRIORITY_OPTIONS = [
    { id: 'high', caption: 'High' },
    { id: 'medium', caption: 'Medium' },
    { id: 'low', caption: 'Low' },
];
export const REPEAT_OPTIONS = [
    { id: 'none', caption: 'Never' },
    { id: 'daily', caption: 'Daily' },
    { id: 'weekly', caption: 'Weekly' },
    { id: 'monthly', caption: 'Monthly' },
    { id: 'custom', caption: 'Custom' },
];
// Custom repeat: the weekdays to repeat on (0 = Sunday ... 6 = Saturday) and how many more times it repeats.
export const WEEKDAYS = [
    { id: 0, name: 'Sunday', short: 'Sun' },
    { id: 1, name: 'Monday', short: 'Mon' },
    { id: 2, name: 'Tuesday', short: 'Tue' },
    { id: 3, name: 'Wednesday', short: 'Wed' },
    { id: 4, name: 'Thursday', short: 'Thu' },
    { id: 5, name: 'Friday', short: 'Fri' },
    { id: 6, name: 'Saturday', short: 'Sat' },
];
export const REPEAT_COUNT_MAX = 52;
export const typeName = (id) => (REMINDER_TYPES.find((t) => t.id === id) || {}).name || '';
const REPEAT_LABEL = { none: '', daily: 'Repeats daily', weekly: 'Repeats weekly', monthly: 'Repeats monthly' };
/** "Repeats weekly" / "Repeats on Mon, Wed, Fri (3 more times)" (empty when it does not repeat). */
export const repeatLabel = (r) => {
    if (r.repeat !== 'custom') return REPEAT_LABEL[r.repeat] || '';
    const days = [...(r.repeatDays || [])].sort((a, b) => a - b);
    const on = days.length === 7 ? 'every day' : `on ${days.map((d) => WEEKDAYS[d].short).join(', ')}`;
    const left = r.repeatsLeft ?? r.repeatCount ?? 0;
    return `Repeats ${on} (${left === 0 ? 'last one' : `${left} more ${left === 1 ? 'time' : 'times'}`})`;
};

const pad = (n) => String(n).padStart(2, '0');
const parseDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
};
export const toIso = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;

/** "December 26, 10:00 AM". The year is added only when it is not the current year. */
export const dateLabel = (date, { weekday = false, year = false } = {}) => {
    const d = parseDate(date);
    const showYear = year || d.getFullYear() !== new Date().getFullYear();
    return d.toLocaleDateString('en-US', { ...(weekday && { weekday: 'long' }), month: 'long', day: 'numeric', ...(showYear && { year: 'numeric' }) });
};
/** "10:00 AM" from "10:00". */
export const timeLabel = (time) => {
    const [h, m] = time.split(':').map(Number);
    return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
};
export const whenLabel = ({ date, time }, opts) => `${dateLabel(date, opts)}, ${timeLabel(time)}`;

/**
 * Date (ISO) of the next occurrence of a repeating reminder. daily / weekly / monthly are every 1 day / week / month;
 * custom uses `every` + `unit`. Month steps are month-end safe: Jan 31 + 1 month = Feb 28/29.
 */
const STEPS = { daily: [1, 'day'], weekly: [1, 'week'], monthly: [1, 'month'] };
export const nextDate = (iso, repeat) => {
    const [n, u] = STEPS[repeat] || [0, 'day'];
    const d = parseDate(iso);
    if (u === 'day') d.setDate(d.getDate() + n);
    else if (u === 'week') d.setDate(d.getDate() + 7 * n);
    else {
        const day = d.getDate();
        d.setDate(1);
        d.setMonth(d.getMonth() + n);
        d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    }
    return toIso(d);
};

/** Next date after `iso` that falls on one of the chosen weekdays (0 = Sunday ... 6 = Saturday); null if none chosen. */
export const nextCustomDate = (iso, days) => {
    const d = parseDate(iso);
    for (let i = 0; i < 7; i++) {
        d.setDate(d.getDate() + 1);
        if (days.includes(d.getDay())) return toIso(d);
    }
    return null;
};
export const PRIORITY_LABEL = { high: 'High priority', medium: 'Medium priority', low: 'Low priority' };

// Dashboard AI assistant cards, mapped to the screens their Figma hotspots point at.
export const AI_CARDS = [
    { id: 'dsa', title: 'Practice DSA Questions', desc: 'Practice arrays, strings and recursion with guided hints.', target: 'chat', seed: 'Practice DSA questions' },
    { id: 'mock', title: 'Mock Exam', desc: 'Test yourself on selected topics with a multiple-choice exam.', target: 'mock' },
];

export const AI_PLACEHOLDER = 'Ask the AI assistant anything...';

// Peer Connect: the 9 peers shown in Discover. With the signed-in trainee (USER) that makes the batch of 10, and the
// Mentor workspace lists the same ten. Every individual trainee carries the common designation "Trainee".
export const PEOPLE = [
    { id: 1, name: 'Rahul Kumar', role: 'Trainee', skills: ['Java', 'Collections', 'REST APIs'], online: true },
    { id: 2, name: 'Ananya Sharma', role: 'Trainee', skills: ['Python', 'DSA'], online: true },
    { id: 3, name: 'Arjun Nair', role: 'Trainee', skills: ['Java', 'Testing'], online: false },
    { id: 4, name: 'Priya Menon', role: 'Trainee', skills: ['Java', 'Collections', 'DSA'], online: true },
    { id: 5, name: 'Sneha Reddy', role: 'Trainee', skills: ['React', 'Spring Boot'], online: true },
    { id: 6, name: 'Vikram Singh', role: 'Trainee', skills: ['SQL', 'Python'], online: false },
    { id: 7, name: 'Meera Joshi', role: 'Trainee', skills: ['Spring Boot', 'Microservices'], online: true },
    { id: 8, name: 'Karan Patel', role: 'Trainee', skills: ['Docker', 'Linux'], online: false },
    { id: 9, name: 'Divya Krishnan', role: 'Trainee', skills: ['React', 'CSS'], online: true },
];

// The user's mentor. Opens the same chat screen as a peer (which also provides calling).
export const MENTOR = { id: 'mentor', name: 'Suresh Narayanan', role: 'Mentor', online: true };

/** A peer or the mentor, by id. */
export const personById = (id) => (id === MENTOR.id ? MENTOR : PEOPLE.find((p) => p.id === id));

// The one peer assigned to the user for the weekly session. weekday: 0 = Sunday ... 6 = Saturday.
export const WEEKLY_SESSION = { peerId: 4, weekday: 5, time: '16:00', description: 'Java Collections practice' };

// Peer History tab: completed sessions, newest first. date is ISO, time / endTime are 24h HH:mm.
export const SESSION_HISTORY = [
    { id: 101, peerId: 4, date: '2026-12-25', time: '16:00', endTime: '17:00', topic: 'Java Collections practice', mode: 'Video call', type: 'Weekly session', status: 'completed', summary: 'Worked through List, Set and Map trade-offs and solved three HashMap exercises together.' },
    { id: 102, peerId: 2, date: '2026-12-18', time: '16:00', endTime: '16:45', topic: 'DSA: arrays and strings', mode: 'Video call', type: 'Weekly session', status: 'completed', summary: 'Practised two-pointer and sliding-window problems; agreed to revisit recursion next time.' },
    { id: 103, peerId: 1, date: '2026-12-11', time: '11:00', endTime: '12:30', topic: 'REST API design', mode: 'Chat', type: 'Scheduled session', status: 'completed', summary: 'Reviewed resource naming, status codes and error handling for the assignment API.' },
    { id: 104, peerId: 5, date: '2026-12-04', time: '15:30', endTime: '16:15', topic: 'React state management', mode: 'Video call', type: 'Scheduled session', status: 'completed', summary: 'Compared useState and useReducer and refactored a small form together.' },
    { id: 105, peerId: 7, date: '2026-11-27', time: '10:00', endTime: '11:00', topic: 'Spring Boot basics', mode: 'Video call', type: 'Weekly session', status: 'completed', summary: 'Walked through controllers, services and repositories and wired up a first endpoint.' },
    { id: 106, peerId: 4, date: '2026-11-20', time: '16:00', endTime: '16:50', topic: 'Java streams', mode: 'Chat', type: 'Weekly session', status: 'completed', summary: 'Covered map, filter and collect with short exercises.' },
];

/** "1 hr", "45 min", "1 hr 30 min" between two HH:mm times. */
export const durationLabel = (start, end) => {
    const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const d = mins(end) - mins(start);
    const h = Math.floor(d / 60);
    const m = d % 60;
    return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(' ');
};

// The default two-message thread the existing chat screen opens with.
export const defaultThread = () => [
    { me: false, text: `Hi ${USER.name.split(' ')[0]}, ready for the Java session?` },
    { me: true, text: 'Yes, starting in 5 minutes.' },
];

// Messages tab: every conversation with its messages, newest conversation first. `unread` counts incoming
// messages not opened yet; `time` is shown next to the preview. Opening a chat clears its unread count.
export const INITIAL_INBOX = [
    {
        personId: 4, unread: 2, time: '9:14 AM',
        thread: [
            ...defaultThread(),
            { me: false, text: 'Great. I shared the collections notes with you.' },
            { me: false, text: 'Bring your HashMap questions on Friday.' },
        ],
    },
    {
        personId: 'mentor', unread: 1, time: '8:40 AM',
        thread: [{ me: false, text: 'Hi Ibrahim, please share your Spring Boot module status before Friday.' }],
    },
    {
        personId: 1, unread: 1, time: 'Yesterday',
        thread: [{ me: false, text: 'Can we move our REST API review to the afternoon?' }],
    },
    {
        personId: 2, unread: 0, time: 'Mon',
        thread: [{ me: false, text: 'Thanks for the DSA tips!' }, { me: true, text: 'Anytime. See you next week.' }],
    },
    {
        personId: 9, unread: 1, time: 'Sun',
        thread: [{ me: false, text: 'Hi! Want to pair on React hooks this week?' }],
    },
];

/** ISO date of the next occurrence of a weekly slot. If it is today but the time has passed, use next week. */
export const nextWeekly = ({ weekday, time }, now = new Date()) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const ahead = (weekday - d.getDay() + 7) % 7;
    const [h, m] = time.split(':').map(Number);
    d.setDate(d.getDate() + ahead + (ahead === 0 && now.getHours() * 60 + now.getMinutes() >= h * 60 + m ? 7 : 0));
    return toIso(d);
};

/** This week's session as the app starts: the assigned peer on the next occurrence of the weekly slot. */
export const initialWeeklySession = () => ({
    peerId: WEEKLY_SESSION.peerId,
    date: nextWeekly(WEEKLY_SESSION),
    time: WEEKLY_SESSION.time,
    description: WEEKLY_SESSION.description,
    recurring: true,
});

export const CHAT_HISTORY = ['Java collections help', 'Spring Boot doubts', 'DSA arrays practice'];
export const SUGGESTIONS = ['Practice DSA questions', 'Take a mock exam', 'Explain Spring Boot basics', 'Review my reminders'];

export const NOTIFICATIONS = [
    { id: 1, text: 'Rahul Kumar accepted your connection request', time: '2 min ago', unread: true },
    { id: 2, text: 'Reminder: Prepare for Java Interview at 10:00 AM', time: '1 hr ago', unread: true },
    { id: 3, text: 'Meeting scheduled with Priya Menon', time: 'Yesterday', unread: false },
    { id: 4, text: 'Mock exam result is ready', time: '2 days ago', unread: false },
];

export const LANGUAGES = [{ id: 'en', name: 'English' }, { id: 'hi', name: 'Hindi' }, { id: 'ta', name: 'Tamil' }];
export const TIMEZONES = [{ id: 'ist', name: 'GMT+5:30' }, { id: 'utc', name: 'GMT+0:00' }, { id: 'est', name: 'GMT-5:00' }];
// ---------- My Profile ----------

export const SKILL_LEVELS = [
    { id: 'advanced', caption: 'Advanced' },
    { id: 'intermediate', caption: 'Intermediate' },
    { id: 'beginner', caption: 'Beginner' },
];

// Skills a trainee can add from Edit Profile.
export const SKILL_CATALOG = [
    'Java', 'Collections', 'Spring Boot', 'SQL', 'REST APIs', 'DSA', 'React', 'JavaScript', 'HTML & CSS',
    'Python', 'Git', 'Docker', 'Testing', 'Microservices', 'Linux', 'System Design',
];

// What the trainee can edit from "Edit Profile".
export const INITIAL_PROFILE = {
    headline: 'Java Full-stack Trainee',
    about: 'Trainee on the Java Full-stack program who enjoys turning backend concepts into small working projects. Currently focused on Spring Boot and REST APIs, practising DSA every week, and pairing with peers to learn faster.',
    email: 'ibrahim.yasar@traineeshub.com',
    location: 'Chennai, India',
    skills: [
        { name: 'Java', level: 'advanced' },
        { name: 'Collections', level: 'advanced' },
        { name: 'Spring Boot', level: 'intermediate' },
        { name: 'SQL', level: 'intermediate' },
        { name: 'REST APIs', level: 'intermediate' },
        { name: 'DSA', level: 'beginner' },
    ],
};

// Managed by the program, so shown read-only.
export const PROGRAM = {
    employeeId: 'TRN-2026-0142',
    batch: 'Batch 12 (October 2026)',
    mentor: MENTOR.name,
};


// ---------- Settings ----------

export const AVAILABILITY_OPTIONS = [
    { id: 'available', caption: 'Available' },
    { id: 'busy', caption: 'Busy' },
    { id: 'away', caption: 'Away' },
];
// The dot colour used next to the user's name in the top bar.
export const AVAILABILITY_COLOR = { available: 'success', busy: 'critical', away: 'warning' };
export const availabilityLabel = (id) => (AVAILABILITY_OPTIONS.find((o) => o.id === id) || AVAILABILITY_OPTIONS[0]).caption;

export const INITIAL_PREFS = {
    push: true,
    email: false,
    reminders: true,
    peerMessages: true,
    sessionAlerts: true,
    language: 'en',
    timezone: 'ist',
    availability: 'available',
    showOnline: true,
};

