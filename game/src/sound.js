/**
 * Tiny procedural WebAudio feedback synthesizer (no audio files, no network).
 */

export function createSoundEffects() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          ctx = new AudioCtx();
        } catch {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'sine', gain = 0.08, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    try {
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      vol.gain.setValueAtTime(0.0001, now);
      vol.gain.exponentialRampToValueAtTime(gain, now + 0.015);
      vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(vol);
      vol.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors on restricted environments.
    }
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playRescue(leveledUp) {
      tone(523.25, 0.12, 'triangle', 0.09, 0);
      tone(659.25, 0.14, 'triangle', 0.09, 0.06);
      tone(783.99, 0.2, 'triangle', 0.1, 0.12);
      if (leveledUp) {
        tone(1046.5, 0.26, 'sine', 0.11, 0.2);
      }
    },
    playWrong() {
      tone(190, 0.14, 'sawtooth', 0.06, 0);
      tone(155, 0.18, 'sawtooth', 0.06, 0.07);
    },
    playTimeout() {
      tone(220, 0.18, 'sine', 0.08, 0);
      tone(146.83, 0.3, 'sine', 0.08, 0.12);
    },
    playHint() {
      tone(880, 0.12, 'sine', 0.06, 0);
      tone(1174.66, 0.14, 'sine', 0.05, 0.06);
    },
  };
}
