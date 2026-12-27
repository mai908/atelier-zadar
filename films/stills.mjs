// Planche de contrôle : node films/stills.mjs <dossier> [pas en images] [index du film]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { FPS, filmFrames, films } from "./timelines.mjs";

const [out, step = "45", only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("films/index.tsx"), publicDir: path.resolve("films/.work/public") });
const browsers = await Promise.all(Array.from({ length: 4 }, () => openBrowser("chrome")));
for (const [index, film] of films.entries()) {
  if (only !== undefined && Number(only) !== index) continue;
  const composition = await selectComposition({ serveUrl, id: film.id, inputProps: { index }, puppeteerInstance: browsers[0] });
  const frames = [];
  for (let frame = Math.round(step / 2); frame < filmFrames(film); frame += Number(step)) frames.push(frame);
  const tiles = [];
  const queue = frames.map((frame, position) => ({ frame, position }));
  await Promise.all(browsers.map(async (puppeteerInstance) => {
    while (queue.length) {
      const { frame, position } = queue.shift();
      const { buffer } = await renderStill({ serveUrl, composition, frame, inputProps: { index }, puppeteerInstance, output: null, imageFormat: "jpeg", scale: 0.25 });
      const label = Buffer.from(`<svg width="90" height="18"><rect width="90" height="18" fill="#000"/><text x="4" y="13" font-size="12" fill="#fff" font-family="Arial">${frame} · ${(frame / FPS).toFixed(1)}s</text></svg>`);
      tiles.push({ input: await sharp(buffer).composite([{ input: label, left: 0, top: 0 }]).toBuffer(), left: (position % 5) * 484, top: Math.floor(position / 5) * 274 });
    }
  }));
  await sharp({ create: { width: 2420, height: Math.ceil(frames.length / 5) * 274, channels: 3, background: "#000" } })
    .composite(tiles).jpeg({ quality: 82 }).toFile(path.join(out, `planche-${index + 1}.jpg`));
}
await Promise.all(browsers.map((browser) => browser.close({ silent: true })));
