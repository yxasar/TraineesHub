import { toIso } from './data.js';

// Demo data for the Mentor Dashboard. Dates are relative to today so the demo always has upcoming sessions.
const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return toIso(d);
};

/** This week's Friday (Sunday = 0 ... Saturday = 6). On a weekend it is the coming Friday, so it is never in the past. */
const thisFriday = () => {
    const dow = new Date().getDay();
    return day(dow === 6 ? 6 : dow === 0 ? 5 : 5 - dow);
};
const FRIDAY = thisFriday();

export const MENTOR_ROLE_LABEL = 'Mentor workspace';

// Same shape as the trainee sidebar: primary items, then Settings, My Profile and Logout (ACCOUNT_NAV in data.js).
export const MENTOR_NAV = [
    { id: 'dashboard', label: 'Dashboard', icon: 'HomeIcon' },
    { id: 'trainees', label: 'My Trainees', icon: 'GroupIcon' },
    { id: 'peers', label: 'Peer Connects', icon: 'ChatIcon' },
];
export const MENTOR_PAGE_TITLES = {
    dashboard: 'Dashboard', trainees: 'My Trainees', peers: 'Peer Connects',
    settings: 'Settings', profile: 'My Profile', notifications: 'Notifications',
};

// Below this overall progress a trainee is flagged as needing attention.
export const ATTENTION_BELOW = 50;
export const traineeStatus = (t) => (t.progress < ATTENTION_BELOW ? 'attention' : 'on-track');

export const MENTEES = [
    { id: 't1', name: 'Ibrahim Yasar', online: true, batch: 'Java Batch 12', focus: 'Java Collections', progress: 72, attendance: 96, skills: ['Java', 'Collections', 'Spring Boot'] },
    { id: 't2', name: 'Rahul Kumar', online: true, batch: 'Java Batch 12', focus: 'REST APIs', progress: 81, attendance: 100, skills: ['Java', 'REST APIs', 'SQL'] },
    { id: 't3', name: 'Ananya Sharma', online: true, batch: 'Java Batch 12', focus: 'Data Structures', progress: 64, attendance: 92, skills: ['Python', 'DSA', 'Git'] },
    { id: 't4', name: 'Arjun Nair', online: false, batch: 'Java Batch 12', focus: 'Unit Testing', progress: 38, attendance: 78, skills: ['Java', 'JUnit', 'Mockito'] },
    { id: 't5', name: 'Priya Menon', online: true, batch: 'Java Batch 12', focus: 'Java Collections', progress: 77, attendance: 94, skills: ['Java', 'Collections', 'DSA'] },
    { id: 't6', name: 'Sneha Reddy', online: true, batch: 'Java Batch 12', focus: 'React', progress: 58, attendance: 88, skills: ['React', 'Spring Boot', 'CSS'] },
    { id: 't7', name: 'Vikram Singh', online: false, batch: 'Java Batch 12', focus: 'SQL Joins', progress: 42, attendance: 81, skills: ['SQL', 'Python', 'Git'] },
    { id: 't8', name: 'Meera Joshi', online: true, batch: 'Java Batch 12', focus: 'Microservices', progress: 85, attendance: 98, skills: ['Spring Boot', 'Microservices', 'Docker'] },
    { id: 't9', name: 'Karan Patel', online: false, batch: 'Java Batch 12', focus: 'Docker', progress: 66, attendance: 90, skills: ['Docker', 'Linux', 'Git'] },
    { id: 't10', name: 'Divya Krishnan', online: true, batch: 'Java Batch 12', focus: 'React', progress: 73, attendance: 95, skills: ['React', 'CSS', 'JavaScript'] },
];
export const menteeById = (id) => MENTEES.find((t) => t.id === id);

/** Per-skill progress for the trainee detail dialog, derived from their overall progress. */
export const skillProgress = (t) => t.skills.map((name, i) => ({ name, value: Math.max(5, Math.min(100, t.progress + [10, -6, -16][i % 3])) }));

/**
 * Peer connects: two trainees practising together. The mentor can join one (a video call with both) or open a
 * group chat with the pair. `a` / `b` are trainee ids; completed ones also carry endTime and a summary.
 * Every upcoming one is this week's Friday, each at its own time. Each trainee is in exactly one.
 */
export const PEER_CONNECTS = [
    { id: 'pc1', a: 't2', b: 't5', date: FRIDAY, time: '10:00', topic: 'Java Collections practice', mode: 'Video call', status: 'upcoming' },
    { id: 'pc2', a: 't3', b: 't8', date: FRIDAY, time: '11:30', topic: 'DSA: arrays and strings', mode: 'Video call', status: 'upcoming' },
    { id: 'pc3', a: 't1', b: 't6', date: FRIDAY, time: '14:00', topic: 'REST API design', mode: 'Chat', status: 'upcoming' },
    { id: 'pc4', a: 't4', b: 't7', date: FRIDAY, time: '15:30', topic: 'SQL and JUnit pairing', mode: 'Video call', status: 'upcoming' },
    { id: 'pc10', a: 't9', b: 't10', date: FRIDAY, time: '16:15', topic: 'Docker and React project setup', mode: 'Video call', status: 'upcoming' },
    { id: 'pc6', a: 't2', b: 't1', date: day(-1), time: '16:00', endTime: '17:00', topic: 'HashMap internals', mode: 'Video call', status: 'completed', summary: 'Walked through hashing, collisions and resizing, then solved three exercises together.' },
    { id: 'pc7', a: 't8', b: 't6', date: day(-3), time: '11:00', endTime: '11:45', topic: 'Microservices communication', mode: 'Chat', status: 'completed', summary: 'Compared REST calls with messaging and sketched a small order-service flow.' },
    { id: 'pc8', a: 't7', b: 't4', date: day(-5), time: '14:00', endTime: '14:30', topic: 'SQL joins', mode: 'Video call', status: 'completed', summary: 'Practised inner and left joins on the sample schema. Agreed to revisit subqueries next time.' },
    { id: 'pc9', a: 't5', b: 't1', date: day(-8), time: '10:00', endTime: '11:00', topic: 'Spring Boot basics', mode: 'Video call', status: 'completed', summary: 'Built a small CRUD endpoint together and discussed controller, service and repository layers.' },
];

// The latest feedback shown in a trainee's detail dialog.
export const INITIAL_FEEDBACK = [
    {
        id: 'f0', traineeId: 't5', title: 'Mock exam: Java Collections', kind: 'Mock exam', date: day(-6), status: 'submitted', rating: 4,
        comment: 'Strong grasp of List and Map. Spend a little more time on Set implementations and when to use TreeSet.',
    },
];

/** The person a chat or call screen needs, built from a trainee. */
export const personOf = (t) => ({ id: t.id, name: t.name, role: 'Trainee', online: t.online });

// Mentor's inbox: one conversation per trainee who has written (or been written to). `unread` counts incoming
// messages not opened yet. Trainees without a conversation can still be messaged from My Trainees.
export const INITIAL_MENTOR_INBOX = [
    { traineeId: 't2', unread: 2, time: '9:20 AM', thread: [
        { me: false, text: 'Good morning, Suresh. Can we review my REST API assignment today?' },
        { me: false, text: 'I have pushed the latest changes to the repo.' },
    ] },
    { traineeId: 't3', unread: 1, time: '8:55 AM', thread: [
        { me: false, text: 'I submitted the DSA assignment. Please take a look when you can.' },
    ] },
    { traineeId: 't4', unread: 1, time: 'Yesterday', thread: [
        { me: false, text: 'I am stuck on Mockito stubbing. Could you help?' },
    ] },
    { traineeId: 't1', unread: 0, time: 'Yesterday', thread: [
        { me: true, text: 'Hi Ibrahim, please share your Spring Boot module status before Friday.' },
        { me: false, text: 'Sure, I will share it by Thursday evening.' },
    ] },
];

/** One-line summary of a message for the chat history (files sent without text read as the file names). */
export const previewOf = (m) => m.text || `Shared ${m.files.length === 1 ? m.files[0].name : `${m.files.length} files`}`;

// ---------- Mentor My Profile / notifications ----------
export const INITIAL_MENTOR_PROFILE = {
    headline: 'Senior Java Mentor',
    about: 'Mentor for the Java Full-stack program. I help trainees build strong backend fundamentals, review their assignments and pair them up for peer practice every week.',
    email: 'suresh.narayanan@traineeshub.com',
    location: 'Chennai, India',
    skills: [
        { name: 'Java', level: 'advanced' },
        { name: 'Spring Boot', level: 'advanced' },
        { name: 'Microservices', level: 'advanced' },
        { name: 'SQL', level: 'intermediate' },
        { name: 'System Design', level: 'intermediate' },
        { name: 'Docker', level: 'beginner' },
    ],
};
export const MENTOR_PROGRAM = { employeeId: 'MNT-2026-0017', program: 'Java Full-stack program' };

export const MENTOR_NOTIFICATIONS = [
    { id: 1, text: 'Rahul Kumar sent you 2 new messages', time: '2 min ago', unread: true },
    { id: 2, text: 'Ananya Sharma submitted the DSA assignment for review', time: '1 hr ago', unread: true },
    { id: 3, text: 'Peer connect today: Rahul Kumar and Priya Menon at 4:00 PM', time: '3 hr ago', unread: true },
    { id: 4, text: 'Arjun Nair is below 50% overall progress', time: 'Yesterday', unread: false },
];
