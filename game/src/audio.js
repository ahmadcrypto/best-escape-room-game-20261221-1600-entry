// audio.js — every sound is synthesized; the archive ships no audio files.

let ctx = null;
let enabled = true;

export function setSoundEnabled(on) {
  enabled = on;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = "sine", gain = 0.12, slide = 0, delay = 0 } = {}) {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.08, delay = 0, lowpass = 900 } = {}) {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, { type: "triangle", gain: 0.06 }); },
  examine() { tone(420, 0.12, { type: "sine", gain: 0.05 }); tone(630, 0.14, { gain: 0.04, delay: 0.05 }); },
  beep() { tone(880, 0.09, { type: "square", gain: 0.035 }); },
  denied() { tone(160, 0.22, { type: "sawtooth", gain: 0.06 }); tone(140, 0.26, { type: "sawtooth", gain: 0.06, delay: 0.12 }); },
  unlock() {
    tone(520, 0.12, { type: "triangle", gain: 0.1 });
    tone(780, 0.16, { type: "triangle", gain: 0.1, delay: 0.09 });
    tone(1040, 0.3, { type: "triangle", gain: 0.1, delay: 0.18 });
    noise(0.08, { gain: 0.05, lowpass: 2400 });
  },
  pickup() { tone(740, 0.1, { type: "triangle", gain: 0.09 }); tone(1108, 0.2, { type: "triangle", gain: 0.09, delay: 0.07 }); },
  rattle() { noise(0.16, { gain: 0.12, lowpass: 500 }); noise(0.12, { gain: 0.09, delay: 0.14, lowpass: 420 }); },
  dialTick() { tone(1150, 0.045, { type: "square", gain: 0.03 }); },
  oil() { noise(0.5, { gain: 0.05, lowpass: 1600 }); tone(300, 0.4, { slide: 160, gain: 0.04, delay: 0.1 }); },
  bolt() { noise(0.22, { gain: 0.14, lowpass: 380 }); tone(90, 0.3, { type: "triangle", gain: 0.14, delay: 0.05 }); },
  key() { tone(1320, 0.08, { type: "square", gain: 0.04 }); noise(0.1, { gain: 0.07, delay: 0.08, lowpass: 3000 }); tone(587, 0.25, { type: "triangle", gain: 0.1, delay: 0.16 }); },
  escape() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, { type: "triangle", gain: 0.1, delay: i * 0.14 }));
    noise(0.9, { gain: 0.03, delay: 0.2, lowpass: 4000 });
  },
};
