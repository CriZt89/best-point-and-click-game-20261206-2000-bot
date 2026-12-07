// Tiny WebAudio chimes, made from oscillators: a soft click for
// hotspots, a warm triad when a puzzle lands, a bell for the win.
// Nothing loads, nothing is sampled, silence if audio is refused.

let ctx = null;

function ensureContext() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (err) {
    ctx = null;
  }
  return ctx;
}

function tone(freq, at, dur, gain) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export function clickSound() { tone(660, 0, 0.09, 0.05); }
export function pickupSound() { tone(523, 0, 0.14, 0.06); tone(784, 0.09, 0.18, 0.06); }
export function puzzleSound() {
  tone(392, 0, 0.3, 0.07); tone(523, 0.12, 0.3, 0.07); tone(659, 0.24, 0.42, 0.07);
}
export function bellSound() {
  tone(880, 0, 1.1, 0.08); tone(1318, 0.02, 0.8, 0.04); tone(880, 0.55, 1.2, 0.07);
}
