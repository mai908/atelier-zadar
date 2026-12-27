import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { atelierPhotos, manifestExclusionReason, portfolioProjects } from "../lib/portfolio.mjs";
import { getAtelierMedia, getSiteProjects } from "../lib/site-content.mjs";

const manifest = JSON.parse(await readFile("public/media-manifest.json", "utf8"));

test("every defined photo, video and comparison resolves", () => {
  const projects = getSiteProjects(manifest);
  assert.equal(projects.length, portfolioProjects.length);
  projects.forEach((project, index) => {
    const definition = portfolioProjects[index];
    assert.equal(project.images.length, definition.photos.length);
    assert.equal(Boolean(project.video), Boolean(definition.video));
    assert.equal(Boolean(project.comparison), Boolean(definition.comparison));
  });
  const atelier = getAtelierMedia(manifest);
  assert.ok(atelier.hero);
  assert.equal(
    atelier.groups.reduce((total, group) => total + group.images.length, 0),
    atelierPhotos.length,
  );
});

test("missing media never throws", () => {
  assert.deepEqual(getSiteProjects(undefined), []);
  assert.deepEqual(getSiteProjects({ assets: [] }), []);
  assert.equal(getAtelierMedia({ assets: [] }).hero, undefined);

  const coverId = getSiteProjects(manifest)[0].cover.id;
  const partial = { assets: manifest.assets.filter((asset) => asset.id !== coverId) };
  const [project] = getSiteProjects(partial);
  assert.equal(project.images.length, portfolioProjects[0].photos.length - 1);
  assert.notEqual(project.cover.id, coverId);
});

test("legacy portfolio files and used originals stay out of the manifest", () => {
  assert.equal(manifestExclusionReason("PHOTO-2025-10-05-21-42-02.jpg"), "archived-portfolio");
  assert.equal(manifestExclusionReason(portfolioProjects[0].photos[0].source), "portfolio-source");
  assert.equal(manifestExclusionReason("nouvelle-photo.jpg"), null);
  assert.ok(manifest.assets.every((asset) => asset.path.startsWith("media/")));
});
