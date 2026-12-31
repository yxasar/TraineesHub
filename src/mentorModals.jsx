import React from 'react';
import {
    Avatar, Button, FlexCell, FlexRow, FlexSpacer, ModalBlocker, ModalFooter, ModalHeader, ModalWindow, Panel,
    ProgressBar, ScrollBars, StatusIndicator, Tag, Text,
} from '@epam/uui';
import { avatar, dateLabel, timeLabel, durationLabel } from './data.js';
import { skillProgress, traineeStatus } from './mentorData.js';

/** A trainee's overview. Closes with 'message' when the mentor wants to chat with them. */
export function TraineeModal({ trainee, nextSession, lastFeedback, ...modal }) {
    const status = traineeStatus(trainee);
    return (
        <ModalBlocker {...modal}>
            <ModalWindow width={560}>
                <ModalHeader borderBottom title={trainee.name} onClose={() => modal.abort()} />
                <ScrollBars overflowTopEffect="line" overflowBottomEffect="line">
                    <Panel background="surface-main" cx="trainee-detail">
                        <FlexRow columnGap="12" padding="24" vPadding="12">
                            <Avatar img={avatar(trainee.name)} size="48" alt="" />
                            <div className="fb-about">
                                <Text size="none" fontSize="14" color="secondary">{trainee.batch}</Text>
                                <Text size="none" fontSize="14">Current focus: {trainee.focus}</Text>
                            </div>
                            <FlexSpacer />
                            <StatusIndicator
                                size="24"
                                fill="outline"
                                color={status === 'attention' ? 'warning' : 'success'}
                                caption={status === 'attention' ? 'Needs attention' : 'On track'}
                            />
                        </FlexRow>
                        <dl className="mentor-facts">
                            <div><dt>Overall progress</dt><dd>{trainee.progress}%</dd></div>
                            <div><dt>Attendance</dt><dd>{trainee.attendance}%</dd></div>
                            <div><dt>Next peer connect</dt><dd>{nextSession ? `${dateLabel(nextSession.date)}, ${timeLabel(nextSession.time)}` : 'None scheduled'}</dd></div>
                        </dl>
                        <div className="detail-block">
                            <Text size="none" fontSize="12" fontWeight="600" color="secondary">Skills progress</Text>
                            <ul className="skill-bars">
                                {skillProgress(trainee).map((s) => (
                                    <li key={s.name}>
                                        <span className="skill-name">{s.name}</span>
                                        <ProgressBar cx="progress-slim" progress={s.value} hideLabel rawProps={{ 'aria-hidden': true }} />
                                        <span className="skill-val">{s.value}%</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="detail-block">
                            <Text size="none" fontSize="12" fontWeight="600" color="secondary">Latest feedback</Text>
                            {lastFeedback
                                ? <Text size="none" fontSize="14">{lastFeedback.rating} / 5. {lastFeedback.comment}</Text>
                                : <Text size="none" fontSize="14" color="secondary">No feedback given yet.</Text>}
                        </div>
                    </Panel>
                </ScrollBars>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Close" fill="outline" color="secondary" onClick={() => modal.abort()} />
                    <Button caption="Message" color="primary" onClick={() => modal.success('message')} />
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

/** The two trainees of a peer connect, one per line with a profile picture. */
const Participants = ({ names }) => (
    <FlexRow padding="24" vPadding="12" alignItems="start" columnGap="12">
        <FlexCell width={120}><Text size="none" fontSize="14" color="secondary">Participants</Text></FlexCell>
        <FlexCell grow={1}>
            {names.map((n) => (
                <FlexRow key={n} columnGap="12" vPadding="6">
                    <Avatar img={avatar(n)} size="30" alt="" />
                    <Text size="none" fontSize="14">{n} <Text size="none" fontSize="12" color="secondary" cx="inline-note">(Trainee)</Text></Text>
                </FlexRow>
            ))}
        </FlexCell>
    </FlexRow>
);

/** Shown when the mentor presses Join: what the call is, then Join meeting or Cancel. Closes with true to join. */
export function JoinPeerModal({ connect, names, ...modal }) {
    return (
        <ModalBlocker {...modal}>
            <ModalWindow width={520} rawProps={{ 'aria-label': 'Join peer session' }}>
                <ModalHeader borderBottom title="Join peer session" onClose={() => modal.abort()} />
                <ScrollBars overflowTopEffect="line" overflowBottomEffect="line">
                    <Panel background="surface-main">
                        <FlexRow padding="24" vPadding="12" columnGap="12">
                            <FlexCell grow={1}>
                                <Text size="none" fontSize="16" fontWeight="600">{connect.topic}</Text>
                                <Text size="none" fontSize="12" color="secondary">Peer connect between {names.join(' and ')}</Text>
                            </FlexCell>
                            <Tag caption={connect.mode} size="24" />
                        </FlexRow>
                        <Detail label="Date">{dateLabel(connect.date, { weekday: true })}</Detail>
                        <Detail label="Time">{timeLabel(connect.time)}</Detail>
                        <Participants names={names} />
                        <FlexRow padding="24" vPadding="12">
                            <Text size="none" fontSize="12" color="secondary">You will join as the mentor. Your browser may ask to use your camera and microphone, and you can turn them off in the call.</Text>
                        </FlexRow>
                    </Panel>
                </ScrollBars>
                <ModalFooter borderTop>
                    <FlexSpacer />
                    <Button caption="Cancel" fill="outline" color="secondary" onClick={() => modal.abort()} />
                    <Button caption="Join meeting" color="primary" onClick={() => modal.success(true)} />
                </ModalFooter>
            </ModalWindow>
        </ModalBlocker>
    );
}

/** Read-only details of a completed peer connect, opened from the View button. */
export function PeerDetailsModal({ connect, names, ...modal }) {
    return (
        <ModalBlocker {...modal}>
            <ModalWindow width={560} rawProps={{ 'aria-label': 'Peer connect details' }}>
                <ModalHeader borderBottom title="Peer connect details" onClose={() => modal.abort()} />
                <ScrollBars overflowTopEffect="line" overflowBottomEffect="line">
                    <Panel background="surface-main">
                        <FlexRow padding="24" vPadding="12" columnGap="12">
                            <FlexCell grow={1}>
                                <Text size="none" fontSize="16" fontWeight="600">{connect.topic}</Text>
                            </FlexCell>
                            <StatusIndicator size="18" fill="outline" color="success" caption="Completed" />
                        </FlexRow>
                        <Detail label="Date">{dateLabel(connect.date, { weekday: true })}</Detail>
                        <Detail label="Start time">{timeLabel(connect.time)}</Detail>
                        <Detail label="End time">{timeLabel(connect.endTime)}</Detail>
                        <Detail label="Duration">{durationLabel(connect.time, connect.endTime)}</Detail>
                        <Participants names={names} />
                        <Detail label="Mode">{connect.mode}</Detail>
                        <Detail label="Summary">{connect.summary}</Detail>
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
