import assert from "node:assert/strict";
import test from "node:test";
import { captureInfo, createProjects } from "../lib/project-model.mjs";

function asset(id, sourceFolder = ".") {
  return {
    id,
    path: id,
    name: id,
    kind: "image",
    renderable: true,
    representative: true,
    sourceFolder,
    captureDate: null,
    projectId: "",
    stage: "unclassified",
    comparisonAssetId: null,
  };
}

test("capture dates come only from timestamped filenames", () => {
  assert.deepEqual(captureInfo("PHOTO-2025-07-21-10-11-12 2.jpg"), {
    date: "2025-07-21",
    sortKey: "2025-07-21T10:11:12",
  });
  assert.deepEqual(captureInfo("misc-photo.jpg"), { date: null, sortKey: null });
});

test("root-level capture sessions stay separate and are explicitly provisional", () => {
  const assets = [
    asset("PHOTO-2025-01-12-10-00-00.jpg"),
    asset("PHOTO-2025-01-12-10-01-00.jpg"),
    asset("PHOTO-2025-03-05-10-00-00.jpg"),
  ];

  const projects = createProjects(assets);
  const january = projects.find((project) => project.id === "session-2025-01-12");
  const march = projects.find((project) => project.id === "session-2025-03-05");

  assert.ok(
    projects.findIndex((project) => project.id === january.id) <
      projects.findIndex((project) => project.id === march.id),
  );
  assert.equal(january.assetIds.length, 2);
  assert.equal(january.confidence, "low");
  assert.equal(january.needsReview, true);
  assert.equal(march.assetIds.length, 1);
  assert.notEqual(january.id, march.id);
});

test("source folders take precedence and manual reassignment is clearly marked", () => {
  const assets = [
    asset("PHOTO-2025-01-12-10-00-00.jpg", "cuisine"),
    asset("PHOTO-2025-01-12-10-01-00.jpg"),
  ];

  const projects = createProjects(assets, {
    projects: { "custom-project": { name: "Cuisine sur mesure", style: "artisan", created: true } },
    assetProjects: { "PHOTO-2025-01-12-10-01-00.jpg": "custom-project" },
  });

  assert.equal(assets[0].projectId, "folder-cuisine");
  assert.equal(assets[1].projectId, "custom-project");
  assert.equal(projects.find((project) => project.id === "custom-project").confidence, "high");
});

test("project approvals are explicit and do not apply to curated compilations", () => {
  const assets = [asset("PHOTO-2025-01-12-10-00-00.jpg")];
  const projects = createProjects(assets, {
    approvedProjects: {
      "session-2025-01-12": true,
      brand: true,
      workshop: true,
    },
  });

  assert.equal(projects.find((project) => project.id === "session-2025-01-12").approved, true);
  assert.equal(projects.find((project) => project.id === "brand").approved, false);
  assert.equal(projects.find((project) => project.id === "workshop").approved, false);
});
