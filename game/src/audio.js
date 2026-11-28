// Tiny sound effects from the Web Audio oscillator: no audio files, so the
// game loads nothing over the network. Every sound is a short beep with its
// own pitch slide. Muted until the first user gesture creates the context.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        context = new Ctor();
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(startFreq, endFreq, seconds, type, volume) {
    if (muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(startFreq, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(280, 640, 0.16, 'sine', 0.12);
    },
    corn() {
      tone(880, 1320, 0.12, 'triangle', 0.1);
    },
    hit() {
      tone(180, 60, 0.3, 'sawtooth', 0.16);
    },
    caught() {
      tone(320, 70, 0.7, 'sawtooth', 0.14);
    },
    escaped() {
      tone(523, 523, 0.14, 'triangle', 0.12);
      window.setTimeout(() => tone(659, 659, 0.14, 'triangle', 0.12), 130);
      window.setTimeout(() => tone(784, 784, 0.24, 'triangle', 0.12), 260);
    },
  };
}
