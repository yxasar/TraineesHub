import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useUuiContext, useArrayDataSource } from '@epam/uui-core';
import {
    Button, ErrorAlert, FlexRow, FlexSpacer, IconButton, LabeledInput, LinkButton, ModalBlocker, ModalFooter, ModalHeader, ModalWindow,
    Panel, PickerInput, SuccessNotification, Text, TextInput, WarningNotification,
} from '@epam/uui';
import * as I from './icons.js';
import { BRAND } from './data.js';
import { ROLES, DEMO_ACCOUNTS, authenticate } from './auth.js';

const ROLE_ICON = { trainee: I.ProfileIcon, mentor: I.GroupIcon };
const FEATURES = [
    'AI chat and mock exams to practise on your own',
    'Reminders and peer sessions that keep you on track',
    'Mentor guidance, feedback and progress reviews',
];
const DEMO_OPTIONS = ROLES.map((r) => ({ id: r.id, name: `${r.label}: ${DEMO_ACCOUNTS[r.id].email} / ${DEMO_ACCOUNTS[r.id].password}` }));
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "Forgot password": demo only, so it validates the address and confirms, but sends nothing. */
function ForgotPasswordModal({ initial, ...modal }) {
    const [email, setEmail] = useState(initial || '');
    const [error, setError] = useState('');
    const send = () => {
        const v = email.trim();
        if (!v) return setError('Enter your work email');
        if (!EMAIL_PATTERN.test(v)) return setError('Enter a valid email address, like name@epam.com');
        modal.success(v);
    };
    return (
        <ModalBlocker {...modal}>
            <ModalWindow width={440}>
                <ModalHeader borderBottom title="Reset your password" onClose={() => modal.abort()} />
                <Panel background="surface-main" margin="24">
                    <Text size="none" fontSize="14" cx="login-modal-text">Enter your work email and we will send you a link to reset your password.</Text>
                    <LabeledInput htmlFor="reset-email" label="Work email" isInvalid={!!error} validationMessage={error}>
                        <TextInput
                            id="reset-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onValueChange={(v) => { setEmail(v); setError(''); }}
                            onKeyDown={(e) => e.key === 'Enter' && send()}
                            placeholder="name@epam.com"
                            isInvalid={!!error}
                        />
                    </LabeledInput>
                </Panel>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Cancel" fill="outline" color="secondary" onClick={() => modal.abort()} />
                    <Button caption="Send reset link" color="primary" onClick={send} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}

export function Login({ onSignIn }) {
    const { uuiModals, uuiNotifications } = useUuiContext();
    const [role, setRole] = useState('trainee');
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [show, setShow] = useState(false);
    const [touched, setTouched] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const demoSource = useArrayDataSource({ items: DEMO_OPTIONS }, []);
    const demoBox = useRef(null);
    const passwordBox = useRef(null);
    const loginBox = useRef(null);
    const timer = useRef(null);

    // The sign-in page is always light, whatever theme the last signed-in user had. The theme class lives on
    // <body> so UUI's portalled modals and toasts are themed too.
    useLayoutEffect(() => {
        const cl = document.body.classList;
        cl.remove('uui-theme-loveship', 'uui-theme-loveship_dark');
        cl.add('uui-theme-loveship', 'uui-typography');
        return () => clearTimeout(timer.current);
    }, []);

    // Shows the selected demo account only while the form still holds exactly its details.
    const demoId = ROLES.map((r) => r.id).find((id) => role === id && login === DEMO_ACCOUNTS[id].email && password === DEMO_ACCOUNTS[id].password) ?? null;
    // PickerInput ships an invalid autocomplete value ("no") and an unnamed chevron button; fix both. Runs every render so
    // the attributes survive UUI re-creating the elements.
    useEffect(() => {
        const box = demoBox.current;
        if (!box) return;
        box.querySelector('input')?.setAttribute('autocomplete', 'off');
        box.querySelectorAll('.uui-picker_toggler button').forEach((btn) => btn.setAttribute('aria-label', 'Show demo accounts'));
    });
    const loginError = touched && !login.trim() ? 'Enter your username or work email' : '';
    const passwordError = touched && !password ? 'Enter your password' : '';

    const submit = () => {
        if (busy) return;
        setTouched(true);
        setError('');
        if (!login.trim()) { loginBox.current?.querySelector('input')?.focus(); return; }
        if (!password) { passwordBox.current?.querySelector('input')?.focus(); return; }
        setBusy(true);
        // A short wait so the demo behaves like a real sign-in request.
        timer.current = setTimeout(() => {
            const result = authenticate(role, login, password);
            if (result.ok) { onSignIn(role); return; }
            setBusy(false);
            setError(result.error);
            setPassword('');
            passwordBox.current?.querySelector('input')?.focus();
        }, 650);
    };

    const fillDemo = (id) => {
        setRole(id);
        setLogin(DEMO_ACCOUNTS[id].email);
        setPassword(DEMO_ACCOUNTS[id].password);
        setShow(false);
        setError('');
        setTouched(false);
    };

    const forgot = useCallback(async () => {
        const email = await uuiModals.show((p) => <ForgotPasswordModal initial={login.includes('@') ? login.trim() : ''} {...p} />).catch(() => null);
        if (email) {
            uuiNotifications
                .show((p) => <SuccessNotification {...p}><Text size="none" fontSize="14">Demo only: no email was sent to {email}.</Text></SuccessNotification>, { duration: 4 })
                .catch(() => {});
        }
    }, [uuiModals, uuiNotifications, login]);

    const sso = () => {
        uuiNotifications
            .show((p) => <WarningNotification {...p}><Text size="none" fontSize="14">EPAM SSO is not connected in this demo. Sign in with the demo credentials instead.</Text></WarningNotification>, { duration: 5 })
            .catch(() => {});
    };

    return (
        <div className="login">
            <aside className="login-aside" aria-label="About Trainees Hub">
                <div className="login-brand">
                    <span className="brand-logo on-dark">{BRAND.short}</span>
                    <Text size="none" fontSize="20" fontWeight="600" cx="login-brand-name">{BRAND.name}</Text>
                </div>
                <div className="login-aside-body">
                    <h2>Learn, practise and grow with your team.</h2>
                    <ul className="login-features">
                        {FEATURES.map((f) => (
                            <li key={f}><span className="login-tick" aria-hidden="true"><I.CheckIcon /></span>{f}</li>
                        ))}
                    </ul>
                </div>
            </aside>

            <main className="login-main">
                <div className="login-card">
                    <div className="login-brand login-brand-compact">
                        <span className="brand-logo">{BRAND.short}</span>
                        <Text size="none" fontSize="16" fontWeight="600">{BRAND.name}</Text>
                    </div>
                    <h1>Sign in</h1>
                    <Text size="none" fontSize="14" color="secondary" cx="login-sub">Select your role and enter your details to continue.</Text>

                    <form
                        noValidate
                        onSubmit={(e) => { e.preventDefault(); submit(); }}
                        aria-label="Sign in"
                    >
                        <fieldset className="role-select">
                            <legend>Sign in as</legend>
                            <div className="role-options">
                                {ROLES.map((r) => {
                                    const Icon = ROLE_ICON[r.id];
                                    return (
                                        <label key={r.id} className={`role-option ${role === r.id ? 'is-selected' : ''}`}>
                                            <input
                                                type="radio"
                                                name="login-role"
                                                value={r.id}
                                                checked={role === r.id}
                                                onChange={() => { setRole(r.id); setError(''); }}
                                            />
                                            <span className="role-icon" aria-hidden="true"><Icon /></span>
                                            <span className="role-name">{r.label}</span>
                                            <span className="role-check" aria-hidden="true"><I.CheckIcon /></span>
                                        </label>
                                    );
                                })}
                            </div>
                        </fieldset>

                        {error && (
                            <div className="login-alert">
                                <ErrorAlert><Text size="none" fontSize="14">{error}</Text></ErrorAlert>
                            </div>
                        )}

                        <div className="login-field" ref={loginBox}>
                            <LabeledInput htmlFor="login-user" label="Username or work email" isInvalid={!!loginError} validationMessage={loginError}>
                                <TextInput
                                    id="login-user"
                                    name="username"
                                    autoComplete="username"
                                    value={login}
                                    onValueChange={(v) => { setLogin(v); setError(''); }}
                                    placeholder="name@epam.com"
                                    size="42"
                                    isInvalid={!!loginError}
                                />
                            </LabeledInput>
                        </div>

                        <div className="login-field" ref={passwordBox}>
                            <LabeledInput htmlFor="login-password" label="Password" isInvalid={!!passwordError} validationMessage={passwordError}>
                                <div className="password-field">
                                    <TextInput
                                        id="login-password"
                                        name="password"
                                        type={show ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        value={password}
                                        onValueChange={(v) => { setPassword(v); setError(''); }}
                                        placeholder="Enter your password"
                                        size="42"
                                        isInvalid={!!passwordError}
                                    />
                                    <IconButton
                                        cx="password-toggle"
                                        icon={show ? I.EyeOffIcon : I.EyeIcon}
                                        size="30"
                                        onClick={() => setShow((s) => !s)}
                                        rawProps={{
                                            type: 'button',
                                            'aria-label': show ? 'Hide password' : 'Show password',
                                            'aria-pressed': show,
                                            title: show ? 'Hide password' : 'Show password',
                                        }}
                                    />
                                </div>
                            </LabeledInput>
                        </div>

                        <FlexRow cx="login-forgot">
                            <FlexSpacer />
                            <LinkButton caption="Forgot password?" size="24" onClick={forgot} />
                        </FlexRow>

                        <Button
                            cx="login-submit"
                            caption={busy ? 'Signing in...' : 'Sign In'}
                            color="primary"
                            size="42"
                            isDisabled={busy}
                            rawProps={{ type: 'submit', 'aria-busy': busy }}
                        />
                    </form>

                    <div className="login-or" role="separator" aria-label="or"><span>or</span></div>

                    <Button
                        cx="login-sso"
                        caption="Continue with EPAM SSO"
                        icon={I.LockIcon}
                        fill="outline"
                        color="secondary"
                        size="42"
                        onClick={sso}
                    />

                    <section className="demo-box" aria-label="Demo credentials" ref={demoBox}>
                        <label className="demo-label" htmlFor="demo-account">Demo credentials</label>
                        <PickerInput
                            id="demo-account"
                            dataSource={demoSource}
                            getName={(o) => o.name}
                            entityName="demo account"
                            selectionMode="single"
                            valueType="id"
                            placeholder="Select a demo account"
                            disableClear
                            minBodyWidth={320}
                            value={demoId}
                            onValueChange={(id) => id && fillDemo(id)}
                        />
                    </section>
                </div>
            </main>
        </div>
    );
}
