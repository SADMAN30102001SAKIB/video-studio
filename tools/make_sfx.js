// Synthesised SFX kit -> public/sfx/*.wav (16-bit mono, 48 kHz). Deterministic, no downloads.
// Usage: node tools/make_sfx.js
// Sounds are deliberately soft (UI-explainer style); mix them at 0.3-0.6 under the voice.
const fs = require("fs");
const path = require("path");

const SR = 48000;
const OUT = path.join(__dirname, "..", "public", "sfx");

// Seeded noise so every run writes identical files.
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function writeWav(name, samples) {
  const peak = Math.max(1e-9, ...samples.map(Math.abs));
  const gain = 0.89 / peak; // normalise to about -1 dBFS; set loudness with volume in Remotion
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * gain)) * 32767), 44 + i * 2));
  fs.writeFileSync(path.join(OUT, name), buf);
}

const len = (sec) => Math.round(sec * SR);

// One-pole low/high-pass helpers.
function lowpass(x, cutoffAt) {
  let y = 0;
  return x.map((v, i) => {
    const a = 1 - Math.exp((-2 * Math.PI * cutoffAt(i)) / SR);
    y += a * (v - y);
    return y;
  });
}
function highpass(x, cutoff) {
  const a = Math.exp((-2 * Math.PI * cutoff) / SR);
  let px = 0, py = 0;
  return x.map((v) => {
    py = a * (py + v - px);
    px = v;
    return py;
  });
}

// whoosh: band-swept noise, swell then fade (layout transitions)
function whoosh(dur = 0.55) {
  const n = len(dur);
  const noise = Array.from({ length: n }, rnd);
  const swept = lowpass(noise, (i) => 300 + 5200 * Math.sin((Math.PI * i) / n) ** 2);
  const hp = highpass(swept, 180);
  return hp.map((v, i) => {
    const t = i / n;
    return v * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 1.6;
  });
}

// pop: short pitch-dropping sine with a click transient (badges, cards)
function pop(dur = 0.16, f0 = 900, f1 = 260) {
  const n = len(dur);
  let ph = 0;
  return Array.from({ length: n }, (_, i) => {
    const t = i / n;
    const f = f1 + (f0 - f1) * Math.exp(-t * 9);
    ph += (2 * Math.PI * f) / SR;
    const env = Math.exp(-t * 11) * Math.min(1, i / 60);
    return Math.sin(ph) * env;
  });
}

// click: tiny filtered noise tick + body (UI taps, typing, button press)
function click(dur = 0.05) {
  const n = len(dur);
  const noise = highpass(Array.from({ length: n }, rnd), 2500);
  return noise.map((v, i) => {
    const t = i / n;
    return v * Math.exp(-t * 26) + Math.sin((2 * Math.PI * 1800 * i) / SR) * Math.exp(-t * 40) * 0.35;
  });
}

// tick: very short high blip (list items, check marks)
function tick(dur = 0.07) {
  const n = len(dur);
  return Array.from({ length: n }, (_, i) => {
    const t = i / n;
    return Math.sin((2 * Math.PI * 2600 * i) / SR) * Math.exp(-t * 30) * Math.min(1, i / 30);
  });
}

// chime: two soft sine partials (success / available / CTA)
function chime(dur = 0.7) {
  const n = len(dur);
  return Array.from({ length: n }, (_, i) => {
    const t = i / SR;
    const env = Math.exp(-t * 6) * Math.min(1, i / 200);
    const env2 = Math.exp(-(t - 0.08) * 6) * (t > 0.08 ? Math.min(1, (i - 0.08 * SR) / 200) : 0);
    return Math.sin(2 * Math.PI * 1318.5 * t) * env * 0.6 + Math.sin(2 * Math.PI * 1975.5 * t) * env2 * 0.5;
  });
}

// thump: low sine hit (light transition impact)
function thump(dur = 0.35) {
  const n = len(dur);
  let ph = 0;
  return Array.from({ length: n }, (_, i) => {
    const t = i / n;
    const f = 48 + 90 * Math.exp(-t * 14);
    ph += (2 * Math.PI * f) / SR;
    return Math.sin(ph) * Math.exp(-t * 7) * Math.min(1, i / 100);
  });
}

fs.mkdirSync(OUT, { recursive: true });
writeWav("whoosh.wav", whoosh());
writeWav("pop.wav", pop());
writeWav("click.wav", click());
writeWav("tick.wav", tick());
writeWav("chime.wav", chime());
writeWav("thump.wav", thump());
console.log("SFX written to", OUT);
