import React from 'react';
import { useUuiContext, useArrayDataSource } from '@epam/uui-core';
import {
    Avatar, Button, FlexCell, FlexRow, FlexSpacer, LabeledInput, MultiSwitch, Panel, PickerInput,
    StatusIndicator, SuccessNotification, Switch, Tag, Text, useForm,
} from '@epam/uui';
import * as I from './icons.js';
import {
    avatar, USER, SKILL_LEVELS, PROGRAM, AVAILABILITY_OPTIONS, AVAILABILITY_COLOR, availabilityLabel,
    LANGUAGES, TIMEZONES,
} from './data.js';
import { EditProfileModal } from './modals.jsx';

const Muted = ({ children }) => <Text size="none" fontSize="14" color="secondary">{children}</Text>;

/** Label / value pairs as a semantic description list. */
const InfoList = ({ rows }) => (
    <dl className="info-list">
        {rows.map(([label, value]) => (
            <React.Fragment key={label}>
                <dt>{label}</dt>
                <dd>{value || <span className="info-empty">Not provided</span>}</dd>
            </React.Fragment>
        ))}
    </dl>
);

const Section = ({ title, children, cx = '' }) => (
    <Panel background="surface-main" cx={`card ${cx}`}>
        <h4>{title}</h4>
        {children}
    </Panel>
);

/** My Profile. `profile` is the editable part (kept in App); the rest is program-managed or derived from app data. */
export function Profile({ profile, setProfile, prefs, user = USER, details, metaLine, note }) {
    const { uuiModals, uuiNotifications } = useUuiContext();

    const edit = async () => {
        const r = await uuiModals.show((p) => <EditProfileModal {...p} profile={profile} />).catch(() => null);
        if (!r) return;
        setProfile((p) => ({ ...p, ...r }));
        if (prefs.push) {
            uuiNotifications
                .show((p) => <SuccessNotification {...p}><Text size="none" fontSize="14">Profile updated</Text></SuccessNotification>, { duration: 3 })
                .catch(() => {});
        }
    };

    return (
        <div className="stack">
            <Panel background="surface-main" cx="card">
                <div className="profile-head">
                    <Avatar img={avatar(user.name)} size={72} alt="" />
                    <div className="profile-id">
                        <Text size="none" fontSize="24" fontWeight="600">{user.name}</Text>
                        <Text size="none" fontSize="14" color="secondary">{profile.headline}</Text>
                        <FlexRow columnGap="12" rowGap="0" cx="profile-meta">
                            <StatusIndicator size="18" color={AVAILABILITY_COLOR[prefs.availability]} caption={availabilityLabel(prefs.availability)} />
                            <Text size="none" fontSize="12" color="secondary">{metaLine ?? `${user.role} · ${PROGRAM.batch}`}</Text>
                        </FlexRow>
                    </div>
                    <Button caption="Edit Profile" icon={I.EditIcon} color="primary" size="36" onClick={edit} />
                </div>
            </Panel>

            <div className="profile-grid">
                <Section title="About Me">
                    {profile.about
                        ? <Text size="none" fontSize="14" cx="about-text">{profile.about}</Text>
                        : <Muted>Nothing here yet. Use Edit Profile to tell your peers about yourself.</Muted>}
                </Section>

                <Section title="Personal Information">
                    <InfoList
                        rows={details ?? [
                            ['Name', USER.name],
                            ['Employee ID', PROGRAM.employeeId],
                            ['Email', profile.email],
                            ['Location', profile.location],
                            ['Batch', PROGRAM.batch],
                            ['Mentor', PROGRAM.mentor],
                        ]}
                    />
                    <Text size="none" fontSize="12" color="secondary" cx="info-note">{note ?? 'Name, employee ID, batch and mentor are managed by your program admin.'}</Text>
                </Section>
            </div>

            <Section title="Skills & Expertise">
                {profile.skills.length === 0 && <Muted>No skills added yet. Use Edit Profile to add some.</Muted>}
                {SKILL_LEVELS.map((level) => {
                    const items = profile.skills.filter((s) => s.level === level.id);
                    if (!items.length) return null;
                    return (
                        <div className="skill-group" key={level.id}>
                            <Text size="none" fontSize="12" fontWeight="600" color="secondary">{level.caption}</Text>
                            <FlexRow columnGap="6" rowGap="6" cx="skill-tags">
                                {items.map((s) => <Tag key={s.name} caption={s.name} size="30" />)}
                            </FlexRow>
                        </div>
                    );
                })}
            </Section>
        </div>
    );
}

/** One switch with a short explanation underneath. */
const SettingSwitch = ({ label, description, ...editable }) => (
    <div className="setting-row">
        <Switch label={label} {...editable} />
        <Text size="none" fontSize="12" color="secondary" cx="setting-desc">{description}</Text>
    </div>
);

/**
 * One section of the unified settings card: a title and short description on the left, the controls on the right.
 * The two columns wrap into one on narrow screens.
 */
const SettingsSection = ({ id, title, description, children }) => (
    <section className="settings-section" aria-labelledby={id}>
        <div className="settings-intro">
            <h4 id={id}>{title}</h4>
            <Text size="none" fontSize="12" color="secondary">{description}</Text>
        </div>
        <div className="settings-fields">{children}</div>
    </section>
);

/**
 * Settings. Dark mode applies immediately. Everything else is edited as a form and applied with Save changes
 * (same useForm pattern as the other forms). Availability shows in the top bar and on My Profile, and
 * Push notifications turns the in-app toasts on or off.
 */
export function Settings({ dark, setDark, prefs, setPrefs }) {
    const { uuiNotifications } = useUuiContext();
    const languages = useArrayDataSource({ items: LANGUAGES }, []);
    const zones = useArrayDataSource({ items: TIMEZONES }, []);

    const { lens, save, revert, isChanged } = useForm({
        value: prefs,
        onSave: (form) => Promise.resolve({ form }),
        onSuccess: (f) => {
            setPrefs(f);
            if (f.push) {
                uuiNotifications
                    .show((p) => <SuccessNotification {...p}><Text size="none" fontSize="14">Settings saved</Text></SuccessNotification>, { duration: 3 })
                    .catch(() => {});
            }
        },
        getMetadata: () => ({ props: {} }),
    });

    // Switches and segmented controls take only value + onValueChange (the rest of toProps is for text inputs).
    const bind = (key) => {
        const { value, onValueChange } = lens.prop(key).toProps();
        return { value, onValueChange };
    };

    return (
        <Panel background="surface-main" cx="card settings-card">
            <SettingsSection id="set-notifications" title="Notifications" description="Choose what you want to be told about.">
                <div className="setting-list">
                    <SettingSwitch label="Push notifications" description="Show in-app pop-up notifications when you save, schedule or update something." {...bind('push')} />
                    <SettingSwitch label="Email notifications" description="Receive a daily summary of your activity by email." {...bind('email')} />
                    <SettingSwitch label="Reminder alerts" description="Get alerted before your reminders are due." {...bind('reminders')} />
                    <SettingSwitch label="Peer message alerts" description="Be notified when a peer or your mentor messages you." {...bind('peerMessages')} />
                    <SettingSwitch label="Session alerts" description="Be notified before a peer session starts." {...bind('sessionAlerts')} />
                </div>
            </SettingsSection>

            <SettingsSection id="set-appearance" title="Appearance & Region" description="Theme, language and time zone.">
                <div className="setting-list">
                    <div className="setting-row">
                        <Switch label="Dark mode" value={dark} onValueChange={setDark} />
                        <Text size="none" fontSize="12" color="secondary" cx="setting-desc">Switch the whole workspace to a dark theme. Applies immediately.</Text>
                    </div>
                    <div className="field-pair">
                        <LabeledInput htmlFor="settings-language" label="Language">
                            <PickerInput id="settings-language" dataSource={languages} getName={(i) => i.name} entityName="language" selectionMode="single" valueType="id" disableClear {...bind('language')} />
                        </LabeledInput>
                        <LabeledInput htmlFor="settings-timezone" label="Time zone">
                            <PickerInput id="settings-timezone" dataSource={zones} getName={(i) => i.name} entityName="time zone" selectionMode="single" valueType="id" disableClear {...bind('timezone')} />
                        </LabeledInput>
                    </div>
                </div>
            </SettingsSection>

            <SettingsSection id="set-privacy" title="Privacy & Availability" description="Your status and what peers can see.">
                <div className="setting-list">
                    <LabeledInput label={<span id="set-availability-label">Availability status</span>} info="Shown next to your name in the top bar and on My Profile.">
                        <MultiSwitch
                            color="secondary"
                            items={AVAILABILITY_OPTIONS}
                            rawProps={{ 'aria-labelledby': 'set-availability-label' }}
                            {...bind('availability')}
                        />
                    </LabeledInput>
                    <SettingSwitch label="Show when I'm online" description="Let peers see your Available / Offline status in Peer Connect." {...bind('showOnline')} />
                </div>
            </SettingsSection>

            <FlexRow columnGap="12" cx="settings-footer">
                <FlexSpacer />
                {isChanged && <Text size="none" fontSize="14" color="secondary" rawProps={{ role: 'status' }}>You have unsaved changes</Text>}
                <Button caption="Reset" fill="outline" color="secondary" isDisabled={!isChanged} onClick={revert} />
                <Button caption="Save changes" color="primary" isDisabled={!isChanged} onClick={save} />
            </FlexRow>
        </Panel>
    );
}
