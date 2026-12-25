import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateQualityScore,
  hammingDistance,
  selectRepresentatives,
} from "./media-analysis.mjs";

test("quality scores favor detailed, high-resolution images", () => {
  const low = calculateQualityScore({
    width: 640,
    height: 480,
    entropy: 2,
    contrast: 18,
    fileSize: 80_000,
  });
  const high = calculateQualityScore({
    width: 2400,
    height: 1800,
    entropy: 6,
    contrast: 70,
    fileSize: 2_000_000,
  });

  assert.ok(high > low);
  assert.ok(high <= 100);
});

test("perceptual hash distance counts changed bits", () => {
  assert.equal(hammingDistance("0000000000000000", "0000000000000000"), 0);
  assert.equal(hammingDistance("0000000000000000", "000000000000000f"), 4);
});

test("representative selection ranks quality, removes near-duplicates and skips unsafe media", () => {
  const selected = selectRepresentatives([
    { path: "lower.jpg", kind: "image", renderable: true, qualityScore: 20, visualHash: "0000000000000000" },
    { path: "best.jpg", kind: "image", renderable: true, qualityScore: 95, visualHash: "0000000000000000" },
    { path: "best 2.jpg", kind: "image", renderable: true, qualityScore: 92, visualHash: "00000000000000ff" },
    { path: "different.jpg", kind: "image", renderable: true, qualityScore: 80, visualHash: "ffffffffffffffff" },
    { path: "broken.jpg", kind: "image", renderable: false, qualityScore: 100, visualHash: "fffffffffffffffe" },
    { path: "clip.mp4", kind: "video", renderable: true, qualityScore: 100, visualHash: "1234567890abcdef" },
  ]);

  assert.deepEqual(selected.map((asset) => asset.path), ["best.jpg", "different.jpg"]);
});
