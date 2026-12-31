import React, { useState } from 'react';
import { readSession, writeSession } from './auth.js';
import { Login } from './login.jsx';
import App from './App.jsx';
import { MentorApp } from './mentor.jsx';

/**
 * Frontend-only role gate for the demo: Login, then the Trainee workspace (the existing app) or the Mentor
 * workspace. The role is kept in sessionStorage; there is no backend and nothing is verified server side.
 */
export default function Gate() {
    const [role, setRole] = useState(readSession);
    const signIn = (r) => { writeSession(r); setRole(r); };
    const signOut = () => { writeSession(null); setRole(null); };

    if (role === 'trainee') return <App onLogout={signOut} />;
    if (role === 'mentor') return <MentorApp onLogout={signOut} />;
    return <Login onSignIn={signIn} />;
}
