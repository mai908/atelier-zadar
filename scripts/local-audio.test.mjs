import assert from "node:assert/strict";
import test from "node:test";
import { frenchVoices, getWaveDurationSeconds } from "../lib/local-audio.mjs";

test("only the verified local female French voice is available", () => {
  assert.deepEqual(frenchVoices, ["Marie"]);
});

function waveWithPadding(durationSeconds) {
  const sampleRate = 22_050;
  const byteRate = sampleRate * 2;
  const dataSize = byteRate * durationSeconds;
  const fillerSize = 4;
  const wav = Buffer.alloc(12 + 24 + 8 + fillerSize + 8 + dataSize);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(byteRate, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("FLLR", 36);
  wav.writeUInt32LE(fillerSize, 40);
  wav.write("data", 48);
  wav.writeUInt32LE(dataSize, 52);
  return wav;
}

test("WAV duration uses the byte rate and skips ancillary metadata chunks", () => {
  assert.equal(getWaveDurationSeconds(waveWithPadding(9)), 9);
});

test("WAV duration rejects invalid or incomplete files", () => {
  assert.throws(() => getWaveDurationSeconds(Buffer.from("not a wave")), /fichier WAV valide/);
  assert.throws(() => getWaveDurationSeconds(waveWithPadding(0)), /Impossible de lire la durée/);
});
