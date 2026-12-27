// Bande-son des films : musique originale, sons d'atelier réels, voix, mixage, mastering.
// node films/audio.mjs <index 0-3>   → films/.work/audio/<film>.wav (48 kHz, stéréo)
import fs from "node:fs";
import path from "node:path";
import { FPS, TRANSITION, filmFrames, films } from "./timelines.mjs";
import { atelierPhotos } from "../lib/portfolio.mjs";

const SR = 48000;
const SOUNDS = "films/.work/sons";
const film = films[Number(process.argv[2])];
const secondsAt = (beat) => (beat * film.beat) / FPS;
const LENGTH = Math.round((filmFrames(film) / FPS) * SR);
const db = (value) => 10 ** (value / 20);
const bus = () => [new Float32Array(LENGTH + SR), new Float32Array(LENGTH + SR)];
let seed = 7 + Number(process.argv[2]) * 101;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- fichiers
function readWav(file) {
  const b = fs.readFileSync(file);
  let o = 12, channels = 2, rate = SR;
  while (b.toString("latin1", o, o + 4) !== "data") {
    if (b.toString("latin1", o, o + 4) === "fmt ") { channels = b.readUInt16LE(o + 10); rate = b.readUInt32LE(o + 12); }
    o += 8 + b.readUInt32LE(o + 4);
  }
  o += 8;
  const frames = Math.floor((b.length - o) / 2 / channels);
  const data = Array.from({ length: 2 }, (_, c) => {
    const x = new Float32Array(frames);
    for (let i = 0; i < frames; i += 1) x[i] = b.readInt16LE(o + (i * channels + Math.min(c, channels - 1)) * 2) / 32768;
    return x;
  });
  return { data, rate, frames };
}
function writeWav(file, [l, r], length) {
  const b = Buffer.alloc(44 + length * 4);
  b.write("RIFF"); b.writeUInt32LE(36 + length * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28);
  b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(length * 4, 40);
  const q = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767 + Math.random() - Math.random())));
  for (let i = 0; i < length; i += 1) { b.writeInt16LE(q(l[i]), 44 + i * 4); b.writeInt16LE(q(r[i]), 46 + i * 4); }
  fs.writeFileSync(file, b);
}

// ---------------------------------------------------------------- filtres
function biquad(x, type, f, q = 0.707, gain = 0) {
  const w = (2 * Math.PI * f) / SR, c = Math.cos(w), a = Math.sin(w) / (2 * q), A = 10 ** (gain / 40), s = 2 * Math.sqrt(A) * a;
  const [b0, b1, b2, a0, a1, a2] = {
    lp: [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + a, -2 * c, 1 - a],
    hp: [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + a, -2 * c, 1 - a],
    peak: [1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A],
    hs: [A * (A + 1 + (A - 1) * c + s), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - s), A + 1 - (A - 1) * c + s, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - s],
  }[type];
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i += 1) {
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const eq = (channels, ...stages) => channels.map((x) => stages.reduce((signal, stage) => biquad(signal, ...stage), x));

function fft(re, im, inverse) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2);
  for (let i = 0; i < n / 2; i += 1) { cos[i] = Math.cos((2 * Math.PI * i) / n); sin[i] = Math.sin((2 * Math.PI * i) / n) * (inverse ? 1 : -1); }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1, step = n / size;
    for (let i = 0; i < n; i += size) for (let k = 0, t = 0; k < half; k += 1, t += step) {
      const a = i + k, b = a + half, r = re[b] * cos[t] - im[b] * sin[t], m = re[b] * sin[t] + im[b] * cos[t];
      re[b] = re[a] - r; im[b] = im[a] - m; re[a] += r; im[a] += m;
    }
  }
}
/** Réverbération : convolution par une réponse de salle synthétique, décorrélée en stéréo. */
function reverb(channels, seconds, tone, preDelay = 0.018) {
  const irLength = Math.round(seconds * SR * 1.4);
  let n = 1; while (n < channels[0].length + irLength) n <<= 1;
  return channels.map((x) => {
    let ir = new Float32Array(irLength);
    const start = Math.round(preDelay * SR);
    for (let i = start; i < irLength; i += 1) ir[i] = (random() * 2 - 1) * Math.exp((-6.9 * (i - start)) / (seconds * SR)) * Math.min(1, (i - start) / 900);
    ir = biquad(biquad(ir, "lp", tone), "hp", 180);
    let e = 0; for (const v of ir) e += v * v;
    const re = new Float64Array(n), im = new Float64Array(n), k = 1 / Math.sqrt(e);
    re.set(x); for (let i = 0; i < irLength; i += 1) im[i] = ir[i] * k;
    fft(re, im, false);
    const yr = new Float64Array(n), yi = new Float64Array(n);
    for (let i = 0; i < n; i += 1) {
      const j = (n - i) & (n - 1);
      const ar = (re[i] + re[j]) / 2, ai = (im[i] - im[j]) / 2, br = (im[i] + im[j]) / 2, bi = (re[j] - re[i]) / 2;
      yr[i] = ar * br - ai * bi; yi[i] = ar * bi + ai * br;
    }
    fft(yr, yi, true);
    return Float32Array.from({ length: x.length }, (_, i) => yr[i] / n);
  });
}
const add = (target, source, gain) => target.forEach((x, c) => { for (let i = 0; i < x.length; i += 1) x[i] += source[c][i] * gain; });

// ---------------------------------------------------------------- sonie (ITU-R BS.1770-4)
function loudness(channels, length) {
  const weighted = channels.map((x) => {
    const stage = (input, b, a) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const y = new Float64Array(length); for (let i = 0; i < length; i += 1) { const v = b[0] * input[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = input[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
    return stage(stage(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, 0.73248077421585]), [1, -2, 1], [-1.99004745483398, 0.99007225036621]);
  });
  const block = SR * 0.4, hop = SR * 0.1, power = [];
  for (let i = 0; i + block <= length; i += hop) {
    let e = 0; for (const w of weighted) for (let k = i; k < i + block; k += 1) e += w[k] * w[k];
    power.push(e / block);
  }
  const lufs = (p) => -0.691 + 10 * Math.log10(p), mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  const gated = power.filter((p) => lufs(p) > -70);
  if (!gated.length) return -70;
  const gate = lufs(mean(gated)) - 10;
  return lufs(mean(gated.filter((p) => lufs(p) > gate)));
}

// ---------------------------------------------------------------- instruments
const NOTE = { C: 0, Cs: 1, Ds: 3, D: 2, E: 4, F: 5, Fs: 6, G: 7, Gs: 8, A: 9, As: 10, B: 11 };
const midi = (name) => { const [, n, o] = name.match(/^([A-G]s?)(\d)$/); return NOTE[n] + (Number(o) + 1) * 12; };
const allSounds = fs.readdirSync(SOUNDS);
const cache = new Map();
const load = (file) => { if (!cache.has(file)) cache.set(file, readWav(path.join(SOUNDS, file))); return cache.get(file); };
const instrument = (pattern, octave = 0) => allSounds.flatMap((file) => { const m = file.match(pattern); return m ? [{ file, midi: midi(m[1]) + octave * 12 }] : []; });
// La banque VSCO nomme les cordes une octave trop bas : hauteur réelle vérifiée par analyse.
const kit = {
  piano: instrument(/^piano_(\w+)\.wav$/), harp: instrument(/^vsco_Harp_KSHarp_(\w+?)_/),
  violins: instrument(/VlnEns_susVib_(\w+?)_/, 1), violas: instrument(/ViolaEns_susvib_(\w+?)_/, 1),
  cellos: instrument(/^vsco_susvib_susvib_(\w+?)_/, 1), bass: instrument(/BKCtbss_SusVib_(\w+?)_/, 1),
  pizz: instrument(/pizzT_pizzT_(\w+?)_/, 1),
};
function place(target, sound, at, { gain = 1, ratio = 1, offset = 0, length = Infinity, attack = 0.002, release = 0.08, pan = 0 } = {}) {
  const start = Math.round(at * SR), count = Math.min(length * SR, (sound.frames - offset * SR - 2) / ratio) | 0;
  const gains = [gain * Math.cos(((pan + 1) * Math.PI) / 4) * 1.414, gain * Math.sin(((pan + 1) * Math.PI) / 4) * 1.414];
  for (let c = 0; c < 2; c += 1) {
    const x = sound.data[c], y = target[c];
    for (let i = 0; i < count; i += 1) {
      const j = start + i; if (j < 0) continue; if (j >= y.length) break;
      const p = offset * SR + i * ratio, k = p | 0, f = p - k;
      const envelope = Math.min(1, i / (attack * SR + 1), (count - i) / (release * SR + 1));
      y[j] += (x[k] * (1 - f) + x[k + 1] * f) * gains[c] * envelope;
    }
  }
}
const ONSET = { violins: 0.12, violas: 0.07, cellos: 0.06, bass: 0.08 };
function note(target, name, pitch, beat, beats, gain, options = {}) {
  const sample = kit[name].reduce((a, b) => (Math.abs(b.midi - pitch) < Math.abs(a.midi - pitch) ? b : a));
  const plucked = name === "piano" || name === "harp" || name === "pizz";
  place(target, load(sample.file), secondsAt(beat) + (plucked ? (random() - 0.4) * 0.014 : -(ONSET[name] ?? 0)), {
    gain, ratio: 2 ** ((pitch - sample.midi) / 12),
    length: secondsAt(beats) + (plucked ? 1.6 : 0.5), attack: plucked ? 0.001 : (options.attack ?? 0.35), release: plucked ? 1.2 : 0.75,
    pan: { violins: -0.4, violas: 0.2, cellos: 0.38, bass: 0.1, harp: -0.28, pizz: 0.25, piano: (pitch - 62) / 70 }[name], ...options,
  });
}

// ---------------------------------------------------------------- partitions
// Accords : [battement, basse, notes]. Mélodies : [battement, durée, note].
const scores = [
  { style: "ample", from: 16, chords: [[0, 35, [59, 62, 66, 73]], [4, 43, [59, 62, 67, 69]], [8, 42, [57, 62, 66, 69]], [12, 45, [57, 61, 64, 71]], [16, 35, [59, 62, 66, 73]], [20, 43, [59, 62, 67, 74]], [24, 38, [57, 62, 66, 69]], [28, 45, [57, 61, 64, 69]], [32, 40, [59, 62, 67, 71]], [36, 43, [59, 62, 67, 69]], [40, 42, [57, 62, 66, 69]], [44, 45, [57, 61, 64, 69]], [48, 35, [59, 62, 66, 73]], [52, 43, [59, 62, 67, 69]], [56, 38, [57, 62, 66, 69]]],
    melody: [[32, 2, 71], [34, 2, 74], [36, 3, 74], [39, 1, 73], [40, 2, 69], [42, 2, 74], [44, 3, 73], [47, 1, 71], [48, 2, 74], [50, 2, 78], [52, 2, 79], [54, 2, 76], [56, 6, 78]], swells: [16, 34, 52, 56] },
  { style: "atelier", from: 20, chords: [[0, 38, [57, 62, 65, 69]], [8, 34, [58, 62, 65, 69]], [12, 36, [55, 60, 64, 67]], [16, 38, [57, 62, 65, 69]], [20, 41, [57, 60, 65, 69]], [24, 34, [58, 62, 65, 70]], [28, 36, [55, 60, 64, 67]], [32, 38, [57, 62, 65, 69]], [36, 41, [57, 60, 65, 69]], [40, 43, [58, 62, 67, 70]], [44, 34, [58, 62, 65, 69]], [48, 36, [55, 60, 64, 67]], [53.5, 38, [57, 62, 66, 69]]],
    melody: [[32, 4, 69], [36, 4, 72], [40, 4, 74], [44, 4, 77], [48, 5.5, 76], [53.5, 5, 78]], swells: [3, 38, 49, 53.5] },
  { style: "valse", from: 9, chords: [[0, 41, [57, 60, 65, 67]], [6, 38, [57, 60, 65, 69]], [9, 34, [58, 62, 65, 69]], [12, 33, [57, 60, 65, 72]], [15, 43, [58, 62, 65, 70]], [18, 34, [58, 62, 65, 69]], [21, 36, [55, 60, 64, 67]], [24, 38, [57, 60, 65, 69]], [27, 34, [58, 62, 65, 69]], [30, 33, [57, 60, 65, 72]], [33, 43, [58, 62, 65, 70]], [36, 36, [55, 60, 64, 70]], [39, 41, [57, 60, 65, 67]]],
    melody: [[18, 2, 77], [20, 1, 74], [21, 3, 76], [24, 2, 77], [26, 1, 72], [27, 3, 74], [30, 2, 72], [32, 1, 77], [33, 3, 74], [36, 2, 76], [38, 1, 79], [39, 5, 77]], swells: [11, 18, 26, 39] },
  { style: "elan", from: 18, chords: [[0, 40, [59, 64, 67, 71]], [8, 36, [60, 64, 67, 71]], [12, 43, [59, 62, 67, 71]], [16, 38, [57, 62, 66, 69]], [20, 40, [59, 64, 67, 71]], [24, 36, [60, 64, 67, 71]], [28, 43, [59, 62, 67, 71]], [32, 38, [57, 62, 66, 69]], [36, 36, [60, 64, 67, 71]], [40, 43, [59, 62, 67, 71]], [44, 38, [57, 62, 66, 69]], [48, 40, [59, 64, 67, 71]], [52, 36, [60, 64, 67, 71]], [56, 43, [59, 62, 67, 71]], [60, 38, [57, 62, 66, 69]], [64, 36, [60, 64, 67, 71]], [66, 43, [59, 62, 67, 71]]],
    melody: [[40, 3, 74], [43, 1, 71], [44, 4, 69], [48, 3, 71], [51, 1, 74], [52, 4, 76], [56, 3, 74], [59, 1, 79], [60, 4, 78], [64, 2, 76], [66, 6, 79]], swells: [18, 36, 54, 66] },
];
const score = scores[Number(process.argv[2])];
const music = bus();
score.chords.forEach(([beat, root, tones], index) => {
  const end = score.chords[index + 1]?.[0] ?? film.beats - 1.5;
  const length = end - beat, last = index === score.chords.length - 1;
  const energy = Math.min(1, 0.45 + (beat / film.outro) * 0.65);
  const t = [root + 12, ...tones];
  if (score.style === "ample") {
    const pattern = [t[0], t[2], t[3], t[4], t[3] + 12, t[4], t[3], t[2]];
    note(music, "piano", root, beat, length, 0.42 * energy);
    for (let k = 0; k < (last ? 6 : length * 2); k += 1) note(music, "piano", pattern[k % 8], beat + k / 2, 1.2, (k % 4 ? 0.3 : 0.42) * energy);
  } else if (score.style === "atelier") {
    note(music, "piano", root, beat, length, 0.36 * energy);
    if (!last) for (let k = 0; k < length * 2; k += 1) {
      note(music, "pizz", [root + 12, t[1] - 0, root + 12, t[2]][k % 4], beat + k / 2, 0.4, (k % 4 ? 0.5 : 0.85) * energy);
      if (beat + k / 2 >= 7 && k % 4 === 3) note(music, "piano", t[4] + 12, beat + k / 2, 1, 0.16);
    } else for (let k = 0; k < 5; k += 1) note(music, "harp", [50, 57, 62, 66, 74][k], beat + k * 0.22, 3, 0.3);
  } else if (score.style === "valse") {
    const pattern = [root + 12, t[1], t[2], t[3], t[4], t[3]];
    note(music, "piano", root, beat, length, 0.3 * energy);
    for (let k = 0; k < (last ? 6 : length * 2); k += 1) {
      note(music, "harp", pattern[k % 6], beat + k / 2, 1.5, (k % 6 ? 0.3 : 0.44) * energy);
      if (k % 6 === 2 && beat < 18) note(music, "piano", t[4] + 12, beat + k / 2, 2, 0.24);
    }
  } else {
    note(music, "piano", root, beat, length, 0.42 * energy);
    if (last) for (let k = 0; k < 6; k += 1) note(music, "piano", [55, 62, 67, 71, 74, 79][k], beat + k * 0.4, 3, 0.26);
    else for (let k = 0; k < length * 2; k += 1) {
      note(music, "piano", [t[2], t[4], t[3], t[4]][k % 4], beat + k / 2, 0.7, (k % 2 ? 0.2 : 0.3) * energy);
      if (beat >= 18 && k % 2 === 0) note(music, "pizz", root + 12, beat + k / 2, 0.4, 0.42 * energy);
    }
  }
  if (beat >= score.from) {
    const swell = { attack: secondsAt(Math.min(1.2, length / 3)) };
    note(music, "bass", root, beat, length, 0.2 * energy, swell);
    note(music, "cellos", root + 12, beat, length, 0.16 * energy, swell);
    note(music, "cellos", tones[0], beat, length, 0.13 * energy, swell);
    note(music, "violas", tones[1], beat, length, 0.13 * energy, swell);
    note(music, "violas", tones[2], beat, length, 0.11 * energy, swell);
    if (beat >= film.outro * 0.45) note(music, "violins", tones[3], beat, length, 0.09 * energy, swell);
  } else note(music, "violas", tones[1], beat, length, 0.07, { attack: 0.9 });
});
for (const [beat, length, pitch] of score.melody) {
  note(music, "violins", pitch, beat, length + 0.15, 0.15, { attack: 0.16 });
  if (score.style !== "atelier") note(music, "piano", pitch, beat, length, 0.2);
}
if (score.style === "atelier") {
  // Pulsation boisée : les percussions sont des bois frappés, pas une batterie.
  for (let beat = 7; beat < film.outro; beat += 0.5) {
    const strong = beat % 2 === 1, file = ["vsco_varWood_wood_click_pp_1.wav", "vsco_varWood_wood_click_pp_2.wav", "vsco_varWood_wood_click_pp_3.wav"][(beat * 2) % 3];
    if (beat % 1 || strong) place(music, load(file), secondsAt(beat), { gain: strong ? 0.3 : 0.14, pan: beat % 1 ? 0.5 : -0.3 });
    if (beat % 4 === 0) place(music, load("vsco_Percussion_LogDrumLo_MedM_v1_rr1_Sum.wav"), secondsAt(beat), { gain: 0.32, pan: -0.15 });
  }
}
for (const beat of score.swells) {
  const cymbal = load("vsco_Percussion_susCymb1-cresc-Median_v1.wav");
  const peak = peakTime(cymbal);
  place(music, cymbal, secondsAt(beat) - Math.min(peak, 2.6), { offset: Math.max(0, peak - 2.6), length: Math.min(peak, 2.6) + 1.8, attack: 1, release: 1.5, gain: 0.11 });
  place(music, load("vsco_Percussion_BDrumNewhit_v2_rr1_Sum.wav"), secondsAt(beat), { gain: 0.5 });
}
function peakTime(sound) {
  let best = 0, at = 0;
  for (let i = 0; i + 4800 < sound.frames; i += 2400) { let e = 0; for (let k = i; k < i + 4800; k += 4) e += sound.data[0][k] ** 2; if (e > best) { best = e; at = i; } }
  return at / SR;
}

// ---------------------------------------------------------------- effets et ambiance
const effects = bus();
const rms = (sound, start, length) => { let e = 0; const a = start * SR | 0, n = length * SR | 0; for (let i = a; i < a + n; i += 1) e += sound.data[0][i] ** 2 + sound.data[1][i] ** 2; return Math.sqrt(e / n / 2); };
/** Extrait le geste le plus net d'un enregistrement réel, dans une plage donnée. */
function gesture(name, from, to, length, at, level, options = {}) {
  const sound = load(`wws_${name}.wav`);
  let best = -1, start = from;
  for (let s = from; s + length < Math.min(to, sound.frames / SR); s += 0.05) {
    const attack = rms(sound, s, length * 0.5) / (rms(sound, Math.max(0, s - 0.12), 0.12) + 0.004) + 6 * rms(sound, s, length);
    if (attack > best) { best = attack; start = s; }
  }
  place(effects, sound, at, { offset: start, length, gain: db(level) / rms(sound, start, length), attack: 0.03, release: length * 0.4, ...options });
}
function whoosh(at, length, level, direction = 1) {
  const n = Math.round(length * SR), noise = new Float32Array(n);
  let low = 0, band = 0;
  for (let i = 0; i < n; i += 1) {
    const p = i / n, shape = Math.sin(Math.PI * p ** 0.75) ** 2, f = 2 * Math.sin((Math.PI * (260 + 1500 * shape)) / SR);
    const high = random() * 2 - 1 - low - 0.9 * band; band += f * high; low += f * band;
    noise[i] = band * shape;
  }
  let e = 0; for (const v of noise) e += v * v;
  const k = db(level) / Math.sqrt(e / n);
  for (let i = 0; i < n; i += 1) {
    const j = Math.round(at * SR) + i; if (j < 0 || j >= LENGTH) continue;
    const pan = direction * (i / n - 0.5) * 1.3;
    effects[0][j] += noise[i] * k * (1 - pan); effects[1][j] += noise[i] * k * (1 + pan);
  }
}
const cues = {
  click: (t) => place(effects, load("vsco_varWood_wood_click_f.wav"), t, { gain: 0.55, pan: 0.15 }),
  impact: (t) => { place(effects, load("vsco_Percussion_BDrumNewhit_v4_rr1_Sum.wav"), t, { gain: 0.5 }); place(effects, load("vsco_varWood_wood_click_ff_2.wav"), t, { gain: 0.35, pan: -0.2 }); },
  chisel: (t) => { gesture("Woodchisellutherie", 0, 54, 0.45, t, -25); gesture("Woodchisellutherie", 20, 54, 0.4, t + 0.62, -27, { pan: 0.3 }); },
  plane: (t) => gesture("Luthierplane", 4, 95, 1.5, t, -26, { pan: -0.2 }),
  handsaw: (t) => gesture("Wheelwrightwoodsaw", 14, 32, 2.6, t, -27, { release: 1.2, pan: 0.2 }),
  tablesaw: (t) => gesture("TablesawElektraBeckum", 10, 50, 1.7, t - 0.12, -25, { release: 0.8 }),
  bandsaw: (t) => gesture("Bandsaw", 6, 74, 1.9, t - 0.08, -26, { release: 0.9 }),
};
const workshop = new Set(atelierPhotos.map((photo) => photo.file));
const ambience = load("wws_Thicknessplaner.wav");
film.shots.forEach((shot, index) => {
  const at = secondsAt(shot.at), end = secondsAt(film.shots[index + 1]?.at ?? film.outro);
  if (shot.sfx) cues[shot.sfx](at);
  if (shot.hit) place(effects, load("vsco_Percussion_BDrumNewhit_v4_rr1_Sum.wav"), at, { gain: 0.42 });
  if (shot.enter === "line") whoosh(at - 0.1, (TRANSITION.line / FPS) * 1.6, -30, 1);
  if (shot.enter === "whip") whoosh(at - 0.16, 0.62, -26, -1);
  if (shot.enter === "light") whoosh(at - 0.25, 1.3, -33, 1);
  if (shot.kind === "wipe") whoosh(at + (end - at) * 0.34, (end - at) * 0.36, -30, 1);
  if ([shot.photo, ...(shot.items ?? []).map((item) => item.photo)].some((photo) => workshop.has(photo))) {
    place(effects, ambience, at - 0.2, { offset: 45 + index * 2.3, length: end - at + 0.5, gain: db(-41) / rms(ambience, 45, 20), attack: 0.35, release: 0.5 });
  }
});
// Signature sonore de la marque, commune aux quatre films.
for (const [at, delay] of [[0, 0.5], [secondsAt(film.outro), 0.7]]) {
  whoosh(at + 0.05, 1.3, -31, 1);
  place(effects, load("vsco_Percussion_BDrumNewhit_v4_rr1_Sum.wav"), at + delay, { gain: 0.5 });
  place(effects, load("vsco_Percussion_Triangle6-Hit_v1_rr1_Sum.wav"), at + delay + 0.25, { gain: 0.09, length: 2.4, release: 1.8, pan: 0.2 });
}

// ---------------------------------------------------------------- voix
const voice = bus(), presence = new Float32Array(LENGTH + SR), cuesOut = [];
for (const line of film.voice) {
  const take = readWav(`films/voix/${line.id}.wav`), at = secondsAt(line.at), length = take.frames / take.rate;
  place(voice, take, at, { ratio: take.rate / SR, length });
  cuesOut.push({ text: line.text, start: at, end: at + length });
  for (let i = Math.max(0, (at - 0.05) * SR) | 0; i < (at + length) * SR; i += 1) presence[i] = 1;
}
let speech = eq(voice, ["hp", 85], ["peak", 240, 1, -2], ["peak", 3200, 0.9, 2.2], ["peak", 6800, 2.4, -2], ["hs", 9500, 0.7, 2]);
{ // Compression douce 3:1, sans pompage.
  let level = 0;
  const attack = Math.exp(-1 / (0.006 * SR)), release = Math.exp(-1 / (0.14 * SR));
  for (let i = 0; i < speech[0].length; i += 1) {
    const x = Math.abs(speech[0][i]); level = x > level ? attack * level + (1 - attack) * x : release * level + (1 - release) * x;
    const over = 20 * Math.log10(level + 1e-9) + 21, gain = over > 0 ? db(-over * 0.66 + 3) : db(3);
    speech[0][i] *= gain; speech[1][i] *= gain;
  }
}
const room = reverb(speech, 0.7, 5200, 0.012);
add(speech, room, 0.075);

// ---------------------------------------------------------------- mixage
let score48 = eq(music, ["hp", 32], ["peak", 320, 0.8, -1.5], ["hs", 7000, 0.7, 1]);
add(score48, reverb(score48, 2.6, 5600, 0.028), 0.34);
add(effects, reverb(effects, 1.5, 4200), 0.2);
const toLevel = (channels, target) => { const g = db(target - loudness(channels, LENGTH)); channels.forEach((x) => { for (let i = 0; i < x.length; i += 1) x[i] *= g; }); };
toLevel(speech, -16.5); toLevel(score48, -21);
const dipped = eq(score48, ["peak", 2400, 0.7, -5]);
const mix = bus();
let duck = 0;
const down = 1 - Math.exp(-1 / (0.16 * SR)), up = 1 - Math.exp(-1 / (0.55 * SR));
for (let i = 0; i < LENGTH; i += 1) {
  const target = presence[Math.min(LENGTH, i + 0.22 * SR | 0)];
  duck += (target - duck) * (target > duck ? down : up);
  const m = db(-8 * duck), e = db(-5 * duck);
  for (let c = 0; c < 2; c += 1) mix[c][i] = speech[c][i] + (score48[c][i] * (1 - duck) + dipped[c][i] * duck) * m + effects[c][i] * e;
}

// ---------------------------------------------------------------- mastering
/** Crête réelle estimée par suréchantillonnage ×4 (interpolation sinc fenêtrée). */
const TAPS = 16, kernel = [1, 2, 3].map((phase) => Array.from({ length: TAPS }, (_, k) => {
  const x = k - TAPS / 2 + 1 - phase / 4; return (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)) * (0.5 + 0.5 * Math.cos((Math.PI * x) / (TAPS / 2)));
}));
function peaks(channels) {
  const out = new Float32Array(LENGTH);
  for (const x of channels) for (let i = 0; i < LENGTH; i += 1) {
    let p = Math.abs(x[i]);
    if (p > 0.35) for (const h of kernel) { let v = 0; for (let k = 0; k < TAPS; k += 1) v += h[k] * (x[i + k - TAPS / 2 + 1] ?? 0); p = Math.max(p, Math.abs(v)); }
    out[i] = Math.max(out[i], p);
  }
  return out;
}
function limit(channels, ceiling) {
  const need = peaks(channels), look = Math.round(0.004 * SR), gain = new Float32Array(LENGTH).fill(1);
  for (let i = 0; i < LENGTH; i += 1) if (need[i] > ceiling) { const g = ceiling / need[i]; for (let k = Math.max(0, i - look); k <= Math.min(LENGTH - 1, i + 24); k += 1) if (g < gain[k]) gain[k] = g; }
  let g = 1; const recover = 1 - Math.exp(-1 / (0.09 * SR));
  for (let i = 0; i < LENGTH; i += 1) { g = gain[i] < g ? gain[i] : g + (gain[i] - g) * recover; gain[i] = g; }
  const smooth = new Float32Array(LENGTH), half = 40, at = (i) => gain[Math.min(LENGTH - 1, Math.max(0, i))];
  let sum = 0;
  for (let k = -half; k <= half; k += 1) sum += at(k);
  for (let i = 0; i < LENGTH; i += 1) { smooth[i] = Math.min(gain[i], sum / (2 * half + 1)); sum += at(i + half + 1) - at(i - half); }
  return channels.map((x) => Float32Array.from(x, (v, i) => (i < LENGTH ? v * smooth[i] : 0)));
}
let master = eq(mix, ["hp", 28], ["hs", 10000, 0.7, 0.8]);
for (const x of master) { const tail = 0.5 * SR; for (let i = 0; i < x.length; i += 1) x[i] *= Math.min(1, i / 480, Math.max(0, (LENGTH - i) / tail)); }
for (let pass = 0; pass < 3; pass += 1) { toLevel(master, -15); master = limit(master, db(-2)); }
const top = 20 * Math.log10(peaks(master).reduce((a, b) => Math.max(a, b), 0));
fs.mkdirSync("films/.work/audio", { recursive: true });
writeWav(`films/.work/audio/${film.id}.wav`, master, LENGTH);

const stem = (channels, from, to) => { const a = from * SR | 0, n = (to - from) * SR | 0; return loudness(channels.map((x) => x.subarray(a, a + n)), n); };
const under = film.voice.map((line, i) => { const { start, end } = cuesOut[i]; const bed = [0, 1].map((c) => Float32Array.from(mix[c], (v, k) => v - speech[c][k])); return stem(speech, start, end) - stem(bed, start, end); });
console.log(`${film.id} : ${(LENGTH / SR).toFixed(2)} s · ${loudness(master, LENGTH).toFixed(1)} LUFS · crête réelle ${top.toFixed(2)} dBTP · voix au-dessus du fond : ${under.map((v) => v.toFixed(0)).join("/")} LU`);

// Sous-titres WebVTT, découpés en répliques lisibles et calés sur la voix.
const stamp = (t) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${(t % 60).toFixed(3).padStart(6, "0")}`;
const wrap = (text) => {
  if (text.length <= 42) return text;
  const spaces = [...text.matchAll(/ /g)].map((m) => m.index);
  const cut = spaces.reduce((a, b) => (Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a));
  return `${text.slice(0, cut)}\n${text.slice(cut + 1)}`;
};
const captions = cuesOut.flatMap(({ text, start, end }) => {
  const parts = text.length <= 74 ? [text] : text.split(/(?<=[,.]) /).reduce((list, part) => { const last = list.at(-1); if (last && `${last} ${part}`.length <= 74) list[list.length - 1] = `${last} ${part}`; else list.push(part); return list; }, []);
  let t = start; const total = parts.reduce((n, part) => n + part.length, 0);
  return parts.map((part) => { const from = t; t += ((end - start) * part.length) / total; return [from, t, part]; });
});
captions.forEach((cue, i) => { cue[1] = Math.min(cue[1] + (captions[i + 1] ? 0.35 : 0.6), captions[i + 1]?.[0] ?? Infinity); });
fs.mkdirSync("public/films", { recursive: true });
fs.writeFileSync(`public/films/${film.id}.fr.vtt`, `WEBVTT\n\n${captions.map(([a, b, text]) => `${stamp(a)} --> ${stamp(b)}\n${wrap(text)}\n`).join("\n")}`);
