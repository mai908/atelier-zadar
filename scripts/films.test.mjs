import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { films } from "../lib/films.mjs";
import { films as timelines } from "../films/timelines.mjs";

test("the four films ship with a playable size, a poster and subtitles", async () => {
  assert.equal(films.length, 4);
  for (const film of films) {
    const { size } = await stat(`public${film.src}`);
    assert.ok(size > 1_000_000 && size < 25_000_000, `${film.id} : ${size} octets`);
    assert.ok((await stat(`public${film.poster}`)).size > 10_000);
    const vtt = await readFile(`public${film.subtitles}`, "utf8");
    assert.ok(vtt.startsWith("WEBVTT\n\n"));
    const spoken = vtt.split("\n").slice(2).filter((line) => line && !line.includes("-->")).join(" ");
    assert.equal(spoken, film.transcript);
  }
});

test("shots follow each other without gaps or backward cuts", () => {
  for (const film of timelines) {
    let previous = film.intro;
    assert.equal(film.shots[0].at, film.intro);
    for (const shot of film.shots.slice(1)) {
      assert.ok(shot.at > previous, `${film.id} : ${shot.at}`);
      previous = shot.at;
    }
    assert.ok(film.outro > previous && film.beats > film.outro);
  }
});
