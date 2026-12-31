import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Avatar, Button, IconButton, Text } from '@epam/uui';
import * as I from './icons.js';
import { avatar } from './data.js';

// UUI's icon set has no camera, camera-off or screen-share glyph, so these are drawn here. Like UUI's own icons they
// are fill-based and take their colour from the surrounding button.
const glyph = (path) => function CallGlyph(props) {
    return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}><path d={path} /></svg>;
};
export const CameraIcon = glyph('M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z');
const CameraOffIcon = glyph('M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.55-.18L19.73 21 21 19.73 3.27 2z');
const ScreenShareIcon = glyph('M20 18c1.1 0 1.99-.9 1.99-2L22 6c0-1.11-.9-2-2-2H4c-1.11 0-2 .89-2 2v10c0 1.1.89 2 2 2H0v2h24v-2h-4zm-7-3.53v-2.19c-2.78 0-4.61.85-6 2.72.56-2.67 2.11-5.33 6-5.87V7l4 3.73-4 3.74z');

// What the browser is asked for. Kept out of the component so the hook gets a stable reference.
const requestCamera = () => navigator.mediaDevices.getUserMedia({ video: true });
const requestScreen = () => navigator.mediaDevices.getDisplayMedia({ video: true });

const describeError = (e, what) => {
    if (e && e.name === 'NotAllowedError') return what === 'screen' ? 'Screen sharing was cancelled or not allowed.' : 'Camera access was blocked. Allow it in your browser to turn the camera on.';
    if (e && e.name === 'NotFoundError') return 'No camera was found on this device.';
    if (e && e.name === 'NotReadableError') return 'The camera is being used by another app.';
    return what === 'screen' ? 'Screen sharing is not available in this browser.' : 'The camera is not available in this browser.';
};

/**
 * Turns a browser media stream on and off. `start` asks the browser (which prompts for permission), `stop` ends every
 * track so the camera light goes out, and a stream the user ends from the browser's own "Stop sharing" bar is
 * detected too. Everything is stopped when the call screen closes.
 */
function useMediaToggle(request, what) {
    const [stream, setStream] = useState(null);
    const [error, setError] = useState('');
    const live = useRef(null);

    const stop = useCallback(() => {
        live.current?.getTracks().forEach((t) => t.stop());
        live.current = null;
        setStream(null);
    }, []);

    const start = useCallback(async () => {
        setError('');
        try {
            const s = await request();
            live.current = s;
            s.getVideoTracks().forEach((t) => t.addEventListener('ended', stop));
            setStream(s);
        } catch (e) {
            setError(describeError(e, what));
        }
    }, [request, what, stop]);

    useEffect(() => stop, [stop]); // leaving the call screen releases the camera / screen
    return { stream, error, start, toggle: () => (live.current ? stop() : start()) };
}

/** A small live preview of one of your own streams. */
function StreamTile({ stream, label, mirrored }) {
    const attach = (el) => {
        if (el && el.srcObject !== stream) el.srcObject = stream;
    };
    return (
        <figure className="call-tile">
            <video ref={attach} className={mirrored ? 'mirrored' : ''} autoPlay muted playsInline />
            <figcaption>{label}</figcaption>
        </figure>
    );
}

/**
 * The calling screen. `mode` is how the call was started from the chat: 'video' turns the camera on straight away,
 * 'voice' starts with it off. Camera and Screen Share use the device's camera and screen picker.
 */
export function Calling({ person, back, mode = 'voice' }) {
    const [mic, setMic] = useState(true);
    const camera = useMediaToggle(requestCamera, 'camera');
    const screen = useMediaToggle(requestScreen, 'screen');
    const cameraOn = !!camera.stream;
    const sharing = !!screen.stream;
    const error = camera.error || screen.error;

    // A video call asks for the camera as soon as the screen opens (the browser shows its permission prompt).
    const startCamera = camera.start;
    useEffect(() => {
        if (mode === 'video') startCamera();
    }, [mode, startCamera]);

    return (
        <div className="call-screen">
            <div className="call-back">
                <Button icon={I.BackIcon} caption="Back" fill="ghost" color="white" onClick={back} />
            </div>

            {(cameraOn || sharing) && (
                <div className="call-self">
                    {sharing && <StreamTile stream={screen.stream} label="You are sharing your screen" />}
                    {cameraOn && <StreamTile stream={camera.stream} label="You" mirrored />}
                </div>
            )}

            {person.members
                ? <div className="call-avatars">{person.members.map((n) => <Avatar key={n} img={avatar(n)} size="60" alt={n} />)}</div>
                : <Avatar img={avatar(person.name)} size="60" alt={person.name} />}
            <Text size="none" fontSize="24" color="white">{person.name}</Text>
            <Text size="none" fontSize="14" color="white">{person.members ? 'Joining peer session...' : 'Calling...'}</Text>
            <Text size="none" fontSize="12" color="white" cx="call-mode">{mode === 'video' ? 'Video call' : 'Voice call'}</Text>
            {error && <Text size="none" fontSize="14" color="white" cx="call-error" rawProps={{ role: 'alert' }}>{error}</Text>}

            <div className="call-controls">
                <div className="call-control">
                    <IconButton
                        icon={I.MicIcon}
                        size="30"
                        color={mic ? 'white' : 'critical'}
                        onClick={() => setMic(!mic)}
                        rawProps={{ 'aria-label': mic ? 'Mute microphone' : 'Unmute microphone', 'aria-pressed': !mic }}
                    />
                    <span className="call-control-label" aria-hidden="true">{mic ? 'Mute' : 'Unmute'}</span>
                </div>
                <div className="call-control">
                    <IconButton
                        icon={cameraOn ? CameraIcon : CameraOffIcon}
                        size="30"
                        color={cameraOn ? 'primary' : 'white'}
                        onClick={camera.toggle}
                        rawProps={{ 'aria-label': cameraOn ? 'Turn camera off' : 'Turn camera on', 'aria-pressed': cameraOn, title: cameraOn ? 'Turn camera off' : 'Turn camera on' }}
                    />
                    <span className="call-control-label" aria-hidden="true">{cameraOn ? 'Camera on' : 'Camera off'}</span>
                </div>
                <div className="call-control">
                    <IconButton
                        icon={ScreenShareIcon}
                        size="30"
                        color={sharing ? 'primary' : 'white'}
                        onClick={screen.toggle}
                        rawProps={{ 'aria-label': sharing ? 'Stop sharing screen' : 'Share screen', 'aria-pressed': sharing, title: sharing ? 'Stop sharing screen' : 'Share screen' }}
                    />
                    <span className="call-control-label" aria-hidden="true">{sharing ? 'Stop sharing' : 'Screen Share'}</span>
                </div>
                <div className="call-control">
                    <IconButton icon={I.PhoneIcon} size="30" color="critical" onClick={back} rawProps={{ 'aria-label': 'End call' }} />
                    <span className="call-control-label" aria-hidden="true">End Call</span>
                </div>
            </div>
        </div>
    );
}
