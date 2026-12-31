import { useEffect, useRef, useState } from 'react';
import './BackgroundMusic.css';

const STORAGE_KEY_MUTED = 'acwhp-bgm-muted';
const STORAGE_KEY_VOLUME = 'acwhp-bgm-volume';

const DEFAULT_VOLUME = 0.4;
const TRACK_TITLE = 'Piano That May Not Be Played That Well';
const TRACK_ARRANGER = "Arranged by Outerlet";

function readStoredVolume() {
    const raw = localStorage.getItem(STORAGE_KEY_VOLUME);
    if (raw === null) return DEFAULT_VOLUME;

    const parsed = parseFloat(raw);
    if (Number.isNaN(parsed)) return DEFAULT_VOLUME;

    return Math.min(1, Math.max(0, parsed));
}

function BackgroundMusic() {
    const audioRef = useRef(null);
    const [isMuted, setIsMuted] = useState(() => localStorage.getItem(STORAGE_KEY_MUTED) === 'true');
    const [volume, setVolume] = useState(readStoredVolume);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.muted = isMuted;
    }, [isMuted]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.volume = volume;
    }, [volume]);

    useEffect(() => {
        const audio = audioRef.current;
        if(!audio) return;

        const storedMuted = localStorage.getItem(STORAGE_KEY_MUTED) === 'true';
        audio.muted = storedMuted;
        audio.volume = readStoredVolume();

        let cancelled = false;
        let interactionHandler = null;

        const startPlayback = () => {
            const playPromise = audio.play();
            if (playPromise && typeof playPromise.then === 'function') {
                playPromise.catch(() => {
                    if (cancelled) return;
                    interactionHandler = () => {
                        audio.play().catch(() => null);
                    };
                    window.addEventListener('pointerdown', interactionHandler, { once: true });
                    window.addEventListener('keydown', interactionHandler, { once: true });
                });
            }
        };

        startPlayback();

        return () => {
            cancelled = true;
            if (interactionHandler) {
                window.removeEventListener('pointerdown', interactionHandler);
                window.removeEventListener('keydown', interactionHandler);
            }
        };
    }, []);

    function toggleMusic() {
        const audio = audioRef.current;
        if (!audio) return;

        const nextMuted = !isMuted;
        setIsMuted(nextMuted);
        localStorage.setItem(STORAGE_KEY_MUTED, String(nextMuted));
        audio.muted = nextMuted;

        if (!nextMuted && audio.paused) {
            audio.play().catch(() => null);
        }
    }

    function handleVolumeChange(e) {
        const nextVolume = parseFloat(e.target.value);
        setVolume(nextVolume);
        localStorage.setItem(STORAGE_KEY_VOLUME, String(nextVolume));

        if (nextVolume > 0 && isMuted) {
            setIsMuted(false);
            localStorage.setItem(STORAGE_KEY_MUTED, 'false');

            const audio = audioRef.current;
            if (audio && audio.paused) {
                audio.play().catch(() => null);
            }
        }
    }

    const isAudible = isPlaying && !isMuted;
    const volumePercent = Math.round(volume * 100);

    return (
        <>
        <audio 
            ref={audioRef}
            src="/outerlet_bgm.mp3"
            loop
            preload="auto"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
        />

        <div className="bgm-controls">
            <div className="bgm-controls__info">
                <span className="bgm-controls__title">{TRACK_TITLE}</span>
                <span className="bgm-controls__arranger">{TRACK_ARRANGER}</span>
            </div>

            <div className="bgm-controls__row">
                <button 
                type="button"
                className={`bgm-toggle${isAudible ? ' bgm-toggle--on' : ''}`}
                onClick={toggleMusic}
                aria-pressed={isAudible}
                aria-label={isAudible ? 'Mute background music' : 'Play background music'}
                title={isAudible ? 'Mute background music' : 'Play background music'}
            >
                {isAudible ? 'ON' : 'OFF'}
            </button>

            <div className="bgm-volume">
                <span className="bgm-volume__label" aria-hidden="true">
                    VOL
                </span>

                <input 
                    type="range"
                    className="bgm-volume__slider"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                    aria-label="Background music volume"
                    title={`Volume: ${volumePercent}`}
                />

                <span className="bgm-volume__value" aria-hidden="true">
                    {volumePercent}
                </span>
            </div>
            </div>
        </div>

       

        </>
    );
}

export default BackgroundMusic;