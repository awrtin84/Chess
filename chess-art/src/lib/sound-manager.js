const SOUND_FILES = {
    move: "/sounds/move.mp3",
    capture: "/sounds/capture.mp3",
    check: "/sounds/check.mp3",
    gameover: "/sounds/gameover.mp3",
};

let audioCache = {};

export function playSound(type) {
    if (typeof window === "undefined") return;

    if (!audioCache[type]) {
        audioCache[type] = new Audio(SOUND_FILES[type]);
    }

    const audio = audioCache[type];
    audio.currentTime = 0;
    audio.play().catch(() => {
        // browser blocked autoplay before first user interaction, ignore
    });
}
