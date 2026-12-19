// Simple Web Audio API sound synthesizer (no external audio files needed)
const SoundFX = (() => {
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem('dtj_muted') === '1';
  } catch (e) {
    muted = false;
  }

  function ensureContext() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.16, delay = 0, endFreq = null) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      try {
        localStorage.setItem('dtj_muted', muted ? '1' : '0');
      } catch (e) {}
      if (!muted) {
        this.playClick();
      }
      return muted;
    },
    playClick() {
      playTone(540, 0.07, 'triangle', 0.12, 0, 680);
    },
    playCorrect() {
      playTone(523.25, 0.12, 'triangle', 0.18, 0);
      playTone(659.25, 0.14, 'triangle', 0.18, 0.08);
      playTone(783.99, 0.2, 'sine', 0.2, 0.16);
    },
    playWrong() {
      playTone(190, 0.14, 'sawtooth', 0.13, 0, 120);
      playTone(135, 0.18, 'sawtooth', 0.12, 0.09, 95);
    },
    playHint() {
      playTone(660, 0.1, 'sine', 0.14, 0);
      playTone(880, 0.12, 'sine', 0.14, 0.07);
      playTone(1046.5, 0.18, 'sine', 0.16, 0.14);
    },
    playWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone(n, 0.22, 'triangle', 0.18, idx * 0.1);
      });
    },
    playLose() {
      playTone(392, 0.2, 'triangle', 0.16, 0);
      playTone(349.23, 0.2, 'triangle', 0.16, 0.18);
      playTone(293.66, 0.35, 'triangle', 0.16, 0.36);
    }
  };
})();
