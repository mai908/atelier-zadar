import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { generateAmbientScore } from "../lib/ambient-score.mjs";

test("the original ambient score produces stereo PCM with a non-silent signal", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "zadar-score-test-"));
  const filename = path.join(directory, "score.wav");

  try {
    await generateAmbientScore(5, filename);
    const wav = await readFile(filename);
    assert.equal(wav.toString("ascii", 0, 4), "RIFF");
    assert.equal(wav.toString("ascii", 8, 12), "WAVE");
    assert.equal(wav.readUInt32LE(24), 48_000);
    assert.equal(wav.readUInt16LE(22), 2);

    let peak = 0;
    for (let offset = 44; offset < wav.length; offset += 2) {
      peak = Math.max(peak, Math.abs(wav.readInt16LE(offset)));
    }
    assert.ok(peak > 0);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("the ambient score rejects invalid durations", async () => {
  await assert.rejects(() => generateAmbientScore(0, "/unused.wav"), RangeError);
});
