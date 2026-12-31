// Demo-only sign in. There is no backend: the accounts below are checked in the browser, and the chosen
// role decides which workspace opens. Nothing here is secure, and none of it should ship to production.

export const ROLES = [
    { id: 'trainee', label: 'Trainee' },
    { id: 'mentor', label: 'Mentor' },
];

export const DEMO_ACCOUNTS = {
    trainee: { role: 'trainee', username: 'trainee', email: 'trainee@epam.com', password: 'Trainee@123', name: 'Ibrahim Yasar' },
    mentor: { role: 'mentor', username: 'mentor', email: 'mentor@epam.com', password: 'Mentor@123', name: 'Suresh Narayanan' },
};

const roleLabel = (id) => ROLES.find((r) => r.id === id).label;
const withArticle = (label) => (/^[aeiou]/i.test(label) ? 'an' : 'a') + ' ' + label;

/** { ok: true } when the demo account matches the selected role, otherwise { ok: false, error }. */
export function authenticate(role, login, password) {
    const id = login.trim().toLowerCase();
    const account = Object.values(DEMO_ACCOUNTS).find((a) => (a.email === id || a.username === id) && a.password === password);
    if (!account) {
        return { ok: false, error: 'Incorrect username or password. Check the demo credentials below and try again.' };
    }
    if (account.role !== role) {
        return { ok: false, error: `This is ${withArticle(roleLabel(account.role))} account. Select ${roleLabel(account.role)} above to sign in with it.` };
    }
    return { ok: true };
}

// The signed-in role is kept for the browser session only, so a refresh stays signed in and closing the tab signs out.
const KEY = 'trainees-hub-role';
export const readSession = () => {
    try {
        const v = sessionStorage.getItem(KEY);
        return v === 'trainee' || v === 'mentor' ? v : null;
    } catch { return null; }
};
export const writeSession = (role) => {
    try {
        if (role) sessionStorage.setItem(KEY, role); else sessionStorage.removeItem(KEY);
    } catch { /* storage unavailable: fine */ }
};
