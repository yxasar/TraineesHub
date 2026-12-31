import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ModalBlocker, ModalWindow, ModalHeader, ModalFooter, Panel, ScrollBars, FlexCell, FlexRow, FlexSpacer, Button, Checkbox, LabeledInput, MultiSwitch, NumericInput, TextInput, TextArea, DatePicker, TimePicker, PickerInput, Text, Avatar, StatusIndicator, IconButton, useForm } from '@epam/uui';
import { useArrayDataSource } from '@epam/uui-core';
import * as I from './icons.js';
import { REMINDER_TYPES, PRIORITY_OPTIONS, REPEAT_OPTIONS, WEEKDAYS, REPEAT_COUNT_MAX, PEOPLE, USER, SKILL_CATALOG, SKILL_LEVELS, personById, avatar, dateLabel, timeLabel, durationLabel, whenLabel, toIso } from './data.js';

const pad = (n) => String(n).padStart(2, '0');
const DESCRIPTION_MAX = 200;

// TimePicker puts its `id` / rawProps on a wrapper <div>, never on the <input>, so a <label for> cannot name
// it. Wrap the picker in a <div ref={returned ref}> and the real input gets an accessible name. Runs every
// render so the attribute survives UUI re-creating the input.
export function useTimeInputName(name) {
    const box = useRef(null);
    useEffect(() => {
        box.current?.querySelector('input')?.setAttribute('aria-label', name);
    });
    return box;
}


// Module-level so useForm sees a stable initial value (it resets the form if this changes).
// date and time use null (not undefined) for "empty": TimePicker throws on undefined.
const NEW_REMINDER = { title: '', description: '', type: 'task', date: null, time: null, priority: 'medium', repeat: 'none', repeatDays: [], repeatCount: 4 };

const minutesOf = (t) => t.hours * 60 + t.minutes;
const nowMinutes = () => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
};

/**
 * Create Reminder, built the way UUI's "Modal with Form" example is:
 * useForm + lens bindings, validation declared in getMetadata, ModalHeader / ScrollBars / ModalFooter,
 * and one FlexRow > FlexCell > LabeledInput per field.
 */
export function CreateReminderModal(props) {
    const typeSource = useArrayDataSource({ items: REMINDER_TYPES }, []);

    const { lens, save, close } = useForm({
        value: NEW_REMINDER,
        onSave: (form) => Promise.resolve({ form }),
        onSuccess: (f) => props.success({
            title: f.title.trim(),
            description: (f.description || '').trim(),
            type: f.type,
            date: f.date,
            time: `${pad(f.time.hours)}:${pad(f.time.minutes)}`,
            priority: f.priority,
            repeat: f.repeat,
            // Only a Custom repeat carries weekdays and a count; the other options are fixed.
            ...(f.repeat === 'custom' && { repeatDays: [...f.repeatDays].sort((a, b) => a - b), repeatCount: f.repeatCount }),
        }),
        getMetadata: () => ({
            props: {
                title: { isRequired: true, validators: [(v) => [!!v && !v.trim() && 'Enter a title']] },
                description: {},
                // Type, Priority and Repeat always hold a value, so they carry no required mark.
                type: {},
                date: { isRequired: true },
                // A time earlier today could never fire, so reject it (the date is read from the parent form).
                time: {
                    isRequired: true,
                    validators: [(t, form) => [!!t && form.date === toIso(new Date()) && minutesOf(t) <= nowMinutes() && 'That time has already passed today']],
                },
                priority: {},
                repeat: {},
                repeatDays: { validators: [(v, form) => [form.repeat === 'custom' && (!v || v.length === 0) && 'Select at least one day']] },
                repeatCount: { validators: [(v, form) => [form.repeat === 'custom' && !(Number.isInteger(v) && v >= 1 && v <= REPEAT_COUNT_MAX) && `Enter a whole number from 1 to ${REPEAT_COUNT_MAX}`]] },
            },
        }),
    });

    // MultiSwitch renders a role="tablist", where aria-invalid / aria-required (part of toProps) are not
    // allowed. Priority and Repeat always have a value, so bind only value + onValueChange.
    const valueOnly = (name) => {
        const { value, onValueChange } = lens.prop(name).toProps();
        return { value, onValueChange };
    };

    // Custom repeat: tick / untick a weekday (kept sorted, Sunday first).
    const repeatDays = lens.prop('repeatDays').get() || [];
    const toggleDay = (id, on) => lens.prop('repeatDays').update((list) => {
        const rest = (list || []).filter((d) => d !== id);
        return (on ? [...rest, id] : rest).sort((a, b) => a - b);
    });

    // Closing a changed form asks "Your data may be lost. Do you want to save data?" (UUI's standard guard).
    const closeModal = useCallback(() => close().then(props.abort).catch(() => {}), [close, props.abort]);

    const timeBox = useTimeInputName('Time');

    return (
        <ModalBlocker {...props} abort={closeModal}>
            <ModalWindow width={560}>
                <ModalHeader borderBottom title="Create Reminder" onClose={closeModal} />
                <ScrollBars overflowTopEffect="line" overflowBottomEffect="line">
                    <Panel background="surface-main">
                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <LabeledInput htmlFor="rem-title" label="Title" {...lens.prop('title').toProps()}>
                                    <TextInput id="rem-title" placeholder="e.g. Submit Java assignment" {...lens.prop('title').toProps()} />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <LabeledInput htmlFor="rem-description" label="Description" isOptional maxLength={DESCRIPTION_MAX} charCounter {...lens.prop('description').toProps()}>
                                    <TextArea id="rem-description" rows={3} maxLength={DESCRIPTION_MAX} placeholder="Add any details you want to remember" {...lens.prop('description').toProps()} />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <LabeledInput htmlFor="rem-type" label="Reminder Type" {...lens.prop('type').toProps()}>
                                    <PickerInput
                                        id="rem-type"
                                        dataSource={typeSource}
                                        getName={(i) => i.name}
                                        entityName="reminder type"
                                        selectionMode="single"
                                        valueType="id"
                                        disableClear
                                        {...lens.prop('type').toProps()}
                                    />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12" columnGap="12" alignItems="start">
                            <FlexCell grow={1} width={0}>
                                <LabeledInput htmlFor="rem-date" label="Date" {...lens.prop('date').toProps()}>
                                    <DatePicker
                                        id="rem-date"
                                        format="DD/MM/YYYY"
                                        placeholder="DD/MM/YYYY"
                                        filter={(day) => !day.isBefore(new Date(), 'day')}
                                        {...lens.prop('date').toProps()}
                                    />
                                </LabeledInput>
                            </FlexCell>
                            <FlexCell grow={1} width={0}>
                                <LabeledInput label="Time" {...lens.prop('time').toProps()}>
                                    <div ref={timeBox}>
                                        <TimePicker format={12} minutesStep={5} placeholder="hh:mm AM" {...lens.prop('time').toProps()} />
                                    </div>
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <LabeledInput label={<span id="rem-priority-label">Priority</span>} {...lens.prop('priority').toProps()}>
                                    <MultiSwitch
                                        color="secondary"
                                        items={PRIORITY_OPTIONS}
                                        rawProps={{ 'aria-labelledby': 'rem-priority-label' }}
                                        {...valueOnly('priority')}
                                    />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <LabeledInput label={<span id="rem-repeat-label">Repeat</span>} {...lens.prop('repeat').toProps()}>
                                    <MultiSwitch
                                        color="secondary"
                                        items={REPEAT_OPTIONS}
                                        rawProps={{ 'aria-labelledby': 'rem-repeat-label' }}
                                        {...valueOnly('repeat')}
                                    />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        {lens.prop('repeat').get() === 'custom' && (
                            <>
                                <FlexRow padding="24" vPadding="12">
                                    <FlexCell grow={1}>
                                        <LabeledInput label={<span id="rem-days-label">Repeat on</span>} {...lens.prop('repeatDays').toProps()}>
                                            <div role="group" aria-labelledby="rem-days-label" className="day-list">
                                                {WEEKDAYS.map((d) => (
                                                    <Checkbox key={d.id} label={d.name} value={repeatDays.includes(d.id)} onValueChange={(on) => toggleDay(d.id, on)} />
                                                ))}
                                            </div>
                                        </LabeledInput>
                                    </FlexCell>
                                </FlexRow>
                                <FlexRow padding="24" vPadding="12">
                                    <FlexCell grow={1}>
                                        <div className="repeat-count">
                                            <LabeledInput htmlFor="rem-count" label="Repeat count" footnote="How many more times the reminder repeats after the first one." {...lens.prop('repeatCount').toProps()}>
                                                <NumericInput id="rem-count" min={1} max={REPEAT_COUNT_MAX} step={1} disableArrows {...lens.prop('repeatCount').toProps()} />
                                            </LabeledInput>
                                        </div>
                                    </FlexCell>
                                </FlexRow>
                            </>
                        )}
                    </Panel>
                </ScrollBars>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Cancel" fill="outline" color="secondary" onClick={closeModal} />
                    <Button caption="Save" color="primary" onClick={save} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}

const parseTime = (t) => {
    const [hours, minutes] = t.split(':').map(Number);
    return { hours, minutes };
};

/**
 * Schedule Peer Session. Same structure as Create Reminder (useForm + lens + getMetadata).
 * Pass `session` to reuse it as Reschedule: the person is fixed, date / time / description are editable.
 */
export function SchedulePeerModal({ session, replaces, ...modal }) {
    const reschedule = !!session;
    const peers = useArrayDataSource({ items: PEOPLE }, []);
    // useForm resets itself if `value` changes identity, so build the initial value once.
    const [initial] = useState(() => (session
        ? { peerId: session.peerId, date: session.date, time: parseTime(session.time), description: session.description }
        : { peerId: null, date: null, time: null, description: '' }));

    const { lens, save, close } = useForm({
        value: initial,
        onSave: (form) => Promise.resolve({ form }),
        onSuccess: (f) => modal.success({
            peerId: f.peerId,
            date: f.date,
            time: `${pad(f.time.hours)}:${pad(f.time.minutes)}`,
            description: f.description.trim(),
        }),
        getMetadata: () => ({
            props: {
                peerId: { isRequired: true },
                date: { isRequired: true },
                time: {
                    isRequired: true,
                    validators: [(t, form) => [!!t && form.date === toIso(new Date()) && minutesOf(t) <= nowMinutes() && 'That time has already passed today']],
                },
                description: { isRequired: true, validators: [(v) => [!!v && !v.trim() && 'Enter a description']] },
            },
        }),
    });

    const closeModal = useCallback(() => close().then(modal.abort).catch(() => {}), [close, modal.abort]);
    const timeBox = useTimeInputName('Time');

    return (
        <ModalBlocker {...modal} abort={closeModal}>
            <ModalWindow width={560}>
                <ModalHeader borderBottom title={reschedule ? 'Reschedule Peer Session' : 'Schedule Peer Session'} onClose={closeModal} />
                <ScrollBars overflowTopEffect="line" overflowBottomEffect="line">
                    <Panel background="surface-main">
                        {replaces && (
                            <FlexRow padding="24" vPadding="12">
                                <Text size="none" fontSize="12" color="secondary">This will replace your current session with {replaces}.</Text>
                            </FlexRow>
                        )}
                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <LabeledInput htmlFor="peer-person" label="Person" {...lens.prop('peerId').toProps()}>
                                    <PickerInput
                                        id="peer-person"
                                        dataSource={peers}
                                        getName={(p) => p.name}
                                        entityName="person"
                                        selectionMode="single"
                                        valueType="id"
                                        placeholder="Select a person"
                                        disableClear
                                        {...lens.prop('peerId').toProps()}
                                        isDisabled={reschedule}
                                    />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12" columnGap="12" alignItems="start">
                            <FlexCell grow={1} width={0}>
                                <LabeledInput htmlFor="peer-date" label="Date" {...lens.prop('date').toProps()}>
                                    <DatePicker
                                        id="peer-date"
                                        format="DD/MM/YYYY"
                                        placeholder="DD/MM/YYYY"
                                        filter={(day) => !day.isBefore(new Date(), 'day')}
                                        {...lens.prop('date').toProps()}
                                    />
                                </LabeledInput>
                            </FlexCell>
                            <FlexCell grow={1} width={0}>
                                <LabeledInput label="Time" {...lens.prop('time').toProps()}>
                                    <div ref={timeBox}>
                                        <TimePicker format={12} minutesStep={5} placeholder="hh:mm AM" {...lens.prop('time').toProps()} />
                                    </div>
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <LabeledInput htmlFor="peer-description" label="Session description" maxLength={DESCRIPTION_MAX} charCounter {...lens.prop('description').toProps()}>
                                    <TextArea
                                        id="peer-description"
                                        rows={3}
                                        maxLength={DESCRIPTION_MAX}
                                        placeholder="What would you like to cover in this session?"
                                        {...lens.prop('description').toProps()}
                                    />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>
                    </Panel>
                </ScrollBars>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Cancel" fill="outline" color="secondary" onClick={closeModal} />
                    <Button caption={reschedule ? 'Reschedule' : 'Schedule'} color="primary" onClick={save} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}

const Detail = ({ label, children }) => (
    <FlexRow padding="24" vPadding="12" alignItems="start" columnGap="12">
        <FlexCell width={120}><Text size="none" fontSize="14" color="secondary">{label}</Text></FlexCell>
        <FlexCell grow={1}><Text size="none" fontSize="14">{children}</Text></FlexCell>
    </FlexRow>
);

/** Read-only details of a scheduled session. Closes with 'reschedule' or 'cancel' so the caller can chain the next step. */
export function ViewSessionModal({ session, ...modal }) {
    const peer = personById(session.peerId);
    return (
        <ModalBlocker {...modal}>
            <ModalWindow width={520}>
                <ModalHeader borderBottom title="Peer Session" onClose={() => modal.abort()} />
                <ScrollBars overflowTopEffect="line" overflowBottomEffect="line">
                    <Panel background="surface-main">
                        <FlexRow padding="24" vPadding="12" columnGap="12">
                            <Avatar img={avatar(peer.name)} size="48" alt="" />
                            <FlexCell grow={1}>
                                <Text size="none" fontSize="16" fontWeight="600">{peer.name}</Text>
                                <Text size="none" fontSize="12" color="secondary">{peer.role}</Text>
                            </FlexCell>
                            <StatusIndicator size="18" fill="outline" color="info" caption="Scheduled" />
                        </FlexRow>
                        <Detail label="Date">{dateLabel(session.date, { weekday: true })}</Detail>
                        <Detail label="Time">{timeLabel(session.time)}</Detail>
                        <Detail label="Description">{session.description}</Detail>
                    </Panel>
                </ScrollBars>
                <ModalFooter borderTop>
                    <Button caption="Cancel session" fill="outline" color="critical" onClick={() => modal.success('cancel')} />
                    <FlexSpacer />
                    <Button caption="Reschedule" fill="outline" color="secondary" onClick={() => modal.success('reschedule')} />
                    <Button caption="Close" color="primary" onClick={() => modal.abort()} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}

/** Confirms cancelling. Esc / click outside / "Keep session" all leave the session untouched. */
export function CancelSessionModal({ session, ...modal }) {
    const peer = personById(session.peerId);
    return (
        <ModalBlocker {...modal}>
            <ModalWindow width={440}>
                <ModalHeader borderBottom title="Cancel this session?" onClose={() => modal.abort()} />
                <Panel margin="24" background="surface-main">
                    <Text size="none" fontSize="14">
                        Your session with {peer.name} on {whenLabel(session)} will be removed.
                    </Text>
                </Panel>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Keep session" fill="outline" color="secondary" onClick={() => modal.abort()} />
                    <Button caption="Cancel session" color="critical" onClick={() => modal.success(true)} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}

/** Full details of a completed session, opened from a Peer History row. Read-only. */
export function HistorySessionModal({ entry, ...modal }) {
    const peer = personById(entry.peerId);
    const participants = [{ name: USER.name, note: 'You' }, { name: peer.name, note: peer.role }];
    return (
        <ModalBlocker {...modal}>
            <ModalWindow width={560}>
                <ModalHeader borderBottom title="Session Details" onClose={() => modal.abort()} />
                <ScrollBars overflowTopEffect="line" overflowBottomEffect="line">
                    <Panel background="surface-main">
                        <FlexRow padding="24" vPadding="12" columnGap="12">
                            <FlexCell grow={1}>
                                <Text size="none" fontSize="16" fontWeight="600">{entry.topic}</Text>
                                <Text size="none" fontSize="12" color="secondary">{entry.type}</Text>
                            </FlexCell>
                            <StatusIndicator size="18" fill="outline" color="success" caption="Completed" />
                        </FlexRow>
                        <Detail label="Date">{dateLabel(entry.date, { weekday: true })}</Detail>
                        <Detail label="Start time">{timeLabel(entry.time)}</Detail>
                        <Detail label="End time">{timeLabel(entry.endTime)}</Detail>
                        <Detail label="Duration">{durationLabel(entry.time, entry.endTime)}</Detail>
                        <FlexRow padding="24" vPadding="12" alignItems="start" columnGap="12">
                            <FlexCell width={120}><Text size="none" fontSize="14" color="secondary">Participants</Text></FlexCell>
                            <FlexCell grow={1}>
                                {participants.map((p) => (
                                    <FlexRow key={p.name} columnGap="12" vPadding="6">
                                        <Avatar img={avatar(p.name)} size="30" alt="" />
                                        <Text size="none" fontSize="14">{p.name} <Text size="none" fontSize="12" color="secondary" cx="inline-note">({p.note})</Text></Text>
                                    </FlexRow>
                                ))}
                            </FlexCell>
                        </FlexRow>
                        <Detail label="Mode">{entry.mode}</Detail>
                        <Detail label="Summary">{entry.summary}</Detail>
                    </Panel>
                </ScrollBars>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Close" color="primary" onClick={() => modal.abort()} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}

const ABOUT_MAX = 500;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Edit Profile. About Me, email, location and skills are editable; name, employee ID, program, batch and mentor
 * are managed by the program, so they are not part of this form. Same structure as Create Reminder:
 * useForm + lens bindings, validation in getMetadata, and the unsaved-changes guard on close.
 */
export function EditProfileModal({ profile, ...modal }) {
    // useForm resets itself if `value` changes identity, so take the starting values once.
    const [initial] = useState(() => ({
        headline: profile.headline,
        about: profile.about,
        email: profile.email,
        location: profile.location,
        skills: profile.skills,
    }));

    const { lens, save, close } = useForm({
        value: initial,
        onSave: (form) => Promise.resolve({ form }),
        onSuccess: (f) => modal.success({
            headline: f.headline.trim(),
            about: (f.about || '').trim(),
            email: f.email.trim(),
            location: (f.location || '').trim(),
            skills: f.skills,
        }),
        getMetadata: () => ({
            props: {
                headline: { isRequired: true, validators: [(v) => [!!v && !v.trim() && 'Enter a headline']] },
                about: {},
                email: { isRequired: true, validators: [(v) => [!!v && !EMAIL_RE.test(v.trim()) && 'Enter a valid email address']] },
                location: {},
                skills: {},
            },
        }),
    });

    const closeModal = useCallback(() => close().then(modal.abort).catch(() => {}), [close, modal.abort]);

    // Skills: one row per skill (level + remove) and a picker that adds from the catalogue.
    const skillsLens = lens.prop('skills');
    const skills = skillsLens.get();
    const addable = useArrayDataSource(
        { items: SKILL_CATALOG.filter((n) => !skills.some((s) => s.name === n)).map((n) => ({ id: n, name: n })) },
        [skills.length],
    );
    const levelOnly = (i) => {
        const { value, onValueChange } = skillsLens.index(i).prop('level').toProps();
        return { value, onValueChange };
    };

    return (
        <ModalBlocker {...modal} abort={closeModal}>
            <ModalWindow width={600}>
                <ModalHeader borderBottom title="Edit Profile" onClose={closeModal} />
                <ScrollBars overflowTopEffect="line" overflowBottomEffect="line">
                    <Panel background="surface-main">
                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <LabeledInput htmlFor="prof-headline" label="Headline" {...lens.prop('headline').toProps()}>
                                    <TextInput id="prof-headline" placeholder="e.g. Java Full-stack Trainee" maxLength={80} {...lens.prop('headline').toProps()} />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <LabeledInput htmlFor="prof-about" label="About Me" isOptional maxLength={ABOUT_MAX} charCounter {...lens.prop('about').toProps()}>
                                    <TextArea id="prof-about" rows={4} maxLength={ABOUT_MAX} placeholder="Tell your peers a little about yourself" {...lens.prop('about').toProps()} />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12" columnGap="12" alignItems="start">
                            <FlexCell grow={1} width={0}>
                                <LabeledInput htmlFor="prof-email" label="Email" {...lens.prop('email').toProps()}>
                                    <TextInput id="prof-email" type="email" placeholder="name@company.com" {...lens.prop('email').toProps()} />
                                </LabeledInput>
                            </FlexCell>
                            <FlexCell grow={1} width={0}>
                                <LabeledInput htmlFor="prof-location" label="Location" isOptional {...lens.prop('location').toProps()}>
                                    <TextInput id="prof-location" placeholder="City, Country" {...lens.prop('location').toProps()} />
                                </LabeledInput>
                            </FlexCell>
                        </FlexRow>

                        <FlexRow padding="24" vPadding="12">
                            <FlexCell grow={1}>
                                <div role="group" aria-labelledby="prof-skills-label">
                                    <Text size="none" fontSize="14" fontWeight="600" cx="field-label"><span id="prof-skills-label">Skills &amp; Expertise</span></Text>
                                    {skills.length === 0 && <Text size="none" fontSize="12" color="secondary" cx="field-hint">No skills yet. Add one below.</Text>}
                                    {skills.map((s, i) => (
                                        <FlexRow key={s.name} columnGap="12" vPadding="6">
                                            <FlexCell grow={1} minWidth={90}><Text size="none" fontSize="14">{s.name}</Text></FlexCell>
                                            <MultiSwitch
                                                color="secondary"
                                                size="30"
                                                items={SKILL_LEVELS.slice().reverse()}
                                                rawProps={{ 'aria-label': `${s.name} proficiency` }}
                                                {...levelOnly(i)}
                                            />
                                            <IconButton
                                                icon={I.CloseIcon}
                                                size="30"
                                                onClick={() => skillsLens.update((list) => list.filter((_, idx) => idx !== i))}
                                                rawProps={{ 'aria-label': `Remove ${s.name}` }}
                                            />
                                        </FlexRow>
                                    ))}
                                    <FlexRow vPadding="12">
                                        <FlexCell grow={1}>
                                            <label className="sr-only" htmlFor="prof-add-skill">Add a skill</label>
                                            <PickerInput
                                                id="prof-add-skill"
                                                dataSource={addable}
                                                value={null}
                                                onValueChange={(name) => { if (name) skillsLens.update((list) => [...list, { name, level: 'beginner' }]); }}
                                                getName={(i) => i.name}
                                                entityName="skill"
                                                selectionMode="single"
                                                valueType="id"
                                                placeholder="Add a skill"
                                                disableClear
                                            />
                                        </FlexCell>
                                    </FlexRow>
                                </div>
                            </FlexCell>
                        </FlexRow>
                    </Panel>
                </ScrollBars>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Cancel" fill="outline" color="secondary" onClick={closeModal} />
                    <Button caption="Save changes" color="primary" onClick={save} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}

// The Figma sidebar has a Logout item; this prototype confirms, then returns to the Dashboard.
export function LogoutModal({ workspace = 'trainee', ...props }) {
    return (
        <ModalBlocker {...props}>
            <ModalWindow width={420}>
                <ModalHeader title="Log out" onClose={() => props.abort()} />
                <Panel margin="24" background="surface-main">
                    <Text size="none" fontSize="14">Are you sure you want to log out of your {workspace} workspace?</Text>
                </Panel>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Cancel" fill="outline" color="secondary" onClick={() => props.abort()} />
                    <Button caption="Log out" color="critical" onClick={() => props.success(true)} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}

export function NewChatModal(props) {
    const [text, setText] = useState('');
    return (
        <ModalBlocker {...props}>
            <ModalWindow width={560}>
                <ModalHeader title="How can I help you?" onClose={() => props.abort()} />
                <Panel margin="24" background="surface-main">
                    <TextArea id="new-chat-text" value={text} onValueChange={setText} rows={4} placeholder="Ask anything about your training..." rawProps={{ 'aria-label': 'Ask anything about your training' }} />
                </Panel>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Cancel" fill="outline" color="secondary" onClick={() => props.abort()} />
                    <Button caption="Start chat" color="primary" onClick={() => props.success(text)} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}
