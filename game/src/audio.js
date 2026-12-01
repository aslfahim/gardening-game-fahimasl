// SUNROOT VALLEY — synthesized sound. No audio files: every effect is a
// small WebAudio oscillator phrase, built the first time the player acts
// (browsers only allow audio after a gesture).
let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, when = 0, lowpass = 1200) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  plant() { tone(320, 0.09, 'triangle', 0.16, 0, 180); noiseBurst(0.06, 0.08); },
  water() { noiseBurst(0.28, 0.14, 0, 900); tone(520, 0.22, 'sine', 0.05, 0, 260); },
  harvest() { tone(523, 0.1, 'triangle', 0.16); tone(659, 0.1, 'triangle', 0.16, 0.08); tone(784, 0.16, 'triangle', 0.18, 0.16); },
  coin() { tone(988, 0.08, 'square', 0.07); tone(1319, 0.14, 'square', 0.07, 0.07); },
  error() { tone(160, 0.16, 'sawtooth', 0.1, 0, 110); },
  dayEnd() { tone(392, 0.12, 'sine', 0.14); tone(523, 0.12, 'sine', 0.14, 0.1); tone(659, 0.22, 'sine', 0.14, 0.2); },
  seasonEnd() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.15, i * 0.12)); },
  click() { tone(700, 0.05, 'square', 0.05); },
  rain() { noiseBurst(0.5, 0.05, 0, 2400); },
  compost() { tone(220, 0.12, 'triangle', 0.14, 0, 330); },
};
