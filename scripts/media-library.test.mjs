import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import { mediaLibrary } from "../lib/media-library.mjs";

test("every library category is backed by files that exist", async () => {
  for (const category of mediaLibrary) {
    assert.ok(category.paths.length > 0, `Catégorie vide : ${category.id}`);
    await Promise.all(category.paths.map((path) => access(`public/${path}`)));
  }
});
