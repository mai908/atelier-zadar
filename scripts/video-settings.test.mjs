import assert from "node:assert/strict";
import test from "node:test";
import {
  getFilmDurationFrames,
  getFilmDurationSeconds,
} from "../lib/video-settings.mjs";

test("automatic duration stays within the 60-second production limit", () => {
  assert.equal(getFilmDurationSeconds("auto", 13), 32);
  assert.equal(getFilmDurationSeconds("auto", 25), 60);
  assert.throws(() => getFilmDurationSeconds("auto", 26), /rester sous 60 secondes/);
  assert.equal(getFilmDurationFrames("auto", 13), 960);
});

test("fixed and custom durations validate their supported ranges", () => {
  assert.equal(getFilmDurationSeconds(45, 120), 45);
  assert.equal(getFilmDurationFrames("custom", 20, 45), 1_350);
  assert.throws(() => getFilmDurationSeconds("custom", 3, 29), RangeError);
  assert.throws(() => getFilmDurationSeconds("custom", 3, 61), RangeError);
});
