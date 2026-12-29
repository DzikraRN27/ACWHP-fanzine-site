import { useEffect, useRef, useState } from 'react';
import './BackgroundMusic.css';

const STORAGE_KEY = 'acwhp-bgm-muted';

function BackgroundMusic() {
    const audioRef = useRef(null);
    const [isMuted, setIsMuted] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true');
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.muted = isMuted;
    }, [isMuted]);

    useEffect(() => {
        const audio = audioRef.current;
        if(!audio) return;

        const storedMuted = localStorage.getItem(STORAGE_KEY) === 'true';
        audio.muted = storedMuted;
        audio.volume = 0.4;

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
        localStorage.setItem(STORAGE_KEY, String(nextMuted));
        audio.muted = nextMuted;

        if (!nextMuted && audio.paused) {
            audio.play().catch(() => null);
        }
    }

    const isAudible = isPlaying && !isMuted;

    return (
        <>
        <audio 
            ref={audioRef}
            src="/outerlet_bg.mp3"
            loop
            preload="auto"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
        />

        <button 
            type="button"
            className={`bgm-toggle${isAudible ? ' bgm-toggle--on' : ''}`}
            onClick={toggleMusic}
            aria-pressed={isAudible}
            aria-label={isAudible ? 'Mute background music' : 'Play background music'}
            title={isAudible ? 'Mute background music' : 'Play background music'}
        >
            {isAudible ? 'BGM ON' : 'BGM OFF'}
        </button>

        </>
    );
}

export default BackgroundMusic;