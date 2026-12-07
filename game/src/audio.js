// audio.js — small synthesized sounds, made with the Web Audio API only.
// No audio files are loaded; every chime is a short oscillator phrase.

let ctx = null;
let muted = false;

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, vol) {
  const ac = audioContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export const sounds = {
  // A soft pluck when Wren picks something up.
  pickup() {
    tone(660, 0, 0.25, 'sine', 0.12);
    tone(990, 0.07, 0.3, 'sine', 0.08);
  },
  // A warm two-note chime when a puzzle clicks into place.
  success() {
    tone(523, 0, 0.4, 'triangle', 0.12);
    tone(659, 0.1, 0.4, 'triangle', 0.12);
    tone(784, 0.2, 0.6, 'triangle', 0.1);
  },
  // Footsteps: two short filtered taps.
  step() {
    tone(180, 0, 0.08, 'sine', 0.05);
  },
  // The ferry bell, low and round.
  bell() {
    tone(392, 0, 0.9, 'sine', 0.14);
    tone(587, 0.05, 0.8, 'sine', 0.06);
  },
  // A paper rustle for dialogue: a short noise-free blip.
  talk() {
    tone(880, 0, 0.05, 'square', 0.02);
  },
  // The final chord when the letter is delivered.
  delivered() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.9, 'triangle', 0.1));
  },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
