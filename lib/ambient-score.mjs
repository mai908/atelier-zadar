import { writeFile } from "node:fs/promises";

const SAMPLE_RATE = 48_000;
const LOOP_SECONDS = 64;
const CHORDS = [
  [38, 45, 50, 53, 57, 60],
  [34, 41, 46, 50, 53, 58],
  [36, 43, 48, 52, 55, 60],
  [31, 38, 43, 48, 50, 57],
];
let cachedLoop;

function frequency(note) {
  return 440 * 2 ** ((note - 69) / 12);
}

function smoothstep(value) {
  const clamped = Math.max(0, Math.min(1, value));
  return clamped * clamped * (3 - 2 * clamped);
}

function createLoop() {
  const samples = LOOP_SECONDS * SAMPLE_RATE;
  const loop = new Float32Array(samples * 2);

  for (let frame = 0; frame < samples; frame += 1) {
    const time = frame / SAMPLE_RATE;
    const section = Math.floor(time / 16);
    const sectionTime = time % 16;
    const crossfade = smoothstep((sectionTime - 13) / 3);
    const currentChord = CHORDS[section % CHORDS.length];
    const nextChord = CHORDS[(section + 1) % CHORDS.length];
    let left = 0;
    let right = 0;

    for (let noteIndex = 0; noteIndex < currentChord.length; noteIndex += 1) {
      const currentFrequency = frequency(currentChord[noteIndex]);
      const nextFrequency = frequency(nextChord[noteIndex]);
      const phase = (time % 16) / 16;
      const oldPhase = time * currentFrequency;
      const newPhase = time * nextFrequency;
      const pan = 0.46 + noteIndex * 0.015;
      const oldSignal =
        Math.sin(oldPhase * Math.PI * 2) * 0.58 +
        Math.sin(oldPhase * Math.PI * 4 + 0.3) * 0.1 +
        Math.sin(oldPhase * Math.PI * 6 + 0.8) * 0.025;
      const newSignal =
        Math.sin(newPhase * Math.PI * 2) * 0.58 +
        Math.sin(newPhase * Math.PI * 4 + 0.3) * 0.1 +
        Math.sin(newPhase * Math.PI * 6 + 0.8) * 0.025;
      const swell = 0.72 + 0.28 * Math.sin(Math.PI * phase) ** 2;
      const signal = (oldSignal * (1 - crossfade) + newSignal * crossfade) * swell;
      left += signal * (1 - pan * 0.16);
      right += signal * (0.84 + pan * 0.16);
    }

    const fadeIn = smoothstep(time / 3);
    const envelope = fadeIn * 0.105;
    const breathe = 1 + Math.sin(time * Math.PI * 2 / 11) * 0.018;
    loop[frame * 2] = left * envelope * breathe;
    loop[frame * 2 + 1] = right * envelope * breathe;
  }

  return loop;
}

function writeWavHeader(buffer, sampleCount) {
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + sampleCount * 4, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(2, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buffer.writeUInt16LE(4, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(sampleCount * 4, 40);
}

export async function generateAmbientScore(durationSeconds, outputPath) {
  if (!Number.isInteger(durationSeconds) || durationSeconds < 1 || durationSeconds > 3_600) {
    throw new RangeError("La durée du thème doit être comprise entre 1 et 3600 secondes.");
  }

  const sampleCount = durationSeconds * SAMPLE_RATE;
  const wav = Buffer.allocUnsafe(44 + sampleCount * 4);
  writeWavHeader(wav, sampleCount);
  cachedLoop ??= createLoop();
  const loopFrames = cachedLoop.length / 2;

  for (let frame = 0; frame < sampleCount; frame += 1) {
    const loopFrame = frame % loopFrames;
    const timeLeft = durationSeconds - frame / SAMPLE_RATE;
    const fadeOut = smoothstep(timeLeft / 3);

    for (let channel = 0; channel < 2; channel += 1) {
      const value = Math.max(-1, Math.min(1, cachedLoop[loopFrame * 2 + channel] * fadeOut));
      const pcm = Math.round(value * 32_767);
      wav.writeInt16LE(pcm, 44 + (frame * 2 + channel) * 2);
    }
  }

  await writeFile(outputPath, wav);
}
