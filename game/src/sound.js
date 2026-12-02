// Tiny WebAudio sound effects, all synthesized in code: no audio files.
// One shared context, unlocked on the first user gesture; every effect is a
// few oscillators or a burst of filtered noise shaped by an envelope.

let context = null;

export function unlockAudio() {
  if (context === null) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) context = new Ctor();
  }
  if (context && context.state === 'suspended') context.resume();
}

function tone(freq, start, dur, type, gain) {
  if (!context) return;
  const t0 = context.currentTime + start;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(context.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(start, dur, from, to, gain) {
  if (!context) return;
  const t0 = context.currentTime + start;
  const length = Math.max(1, Math.floor(context.sampleRate * dur));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  const src = context.createBufferSource();
  src.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const amp = context.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(context.destination);
  src.start(t0);
}

export function playSound(key) {
  if (!context) return;
  if (key === 'plant') {
    tone(300, 0, 0.09, 'triangle', 0.15);
    tone(190, 0.03, 0.1, 'sine', 0.12);
  } else if (key === 'water') {
    noise(0, 0.28, 2400, 700, 0.12);
    tone(880, 0.05, 0.08, 'sine', 0.04);
  } else if (key === 'harvest') {
    tone(523, 0, 0.1, 'triangle', 0.14);
    tone(659, 0.07, 0.1, 'triangle', 0.14);
    tone(784, 0.14, 0.16, 'triangle', 0.14);
  } else if (key === 'coin') {
    tone(988, 0, 0.08, 'square', 0.06);
    tone(1319, 0.06, 0.14, 'square', 0.06);
  } else if (key === 'day') {
    tone(440, 0, 0.12, 'sine', 0.1);
    tone(587, 0.1, 0.18, 'sine', 0.1);
  } else if (key === 'win') {
    tone(523, 0, 0.12, 'triangle', 0.14);
    tone(659, 0.1, 0.12, 'triangle', 0.14);
    tone(784, 0.2, 0.12, 'triangle', 0.14);
    tone(1047, 0.3, 0.3, 'triangle', 0.16);
  } else if (key === 'error') {
    tone(160, 0, 0.12, 'sawtooth', 0.05);
  }
}
