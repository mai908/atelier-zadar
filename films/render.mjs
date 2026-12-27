// Rendu final : node films/render.mjs [index]
//   films/masters/<film>.mp4      master H.264 haute qualité + AAC 320 kbit/s (non versionné)
//   public/films/<film>.mp4       version web, lecture progressive
//   public/films/<film>.webp      affiche (seule avec : node films/render.mjs [index] --affiche)
import { execFile } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import sharp from "sharp";
import { films } from "./timelines.mjs";

const run = promisify(execFile);
const ffmpeg = (...args) => run("npx", ["--no-install", "remotion", "ffmpeg", "-y", "-v", "error", ...args]);
const postersOnly = process.argv.includes("--affiche");
const only = process.argv.slice(2).find((argument) => /^\d$/.test(argument));
await Promise.all(["films/masters", "public/films", "films/.work/image"].map((dir) => mkdir(dir, { recursive: true })));
const serveUrl = await bundle({ entryPoint: path.resolve("films/index.tsx"), publicDir: path.resolve("films/.work/public") });

for (const [index, film] of films.entries()) {
  if (only !== undefined && Number(only) !== index) continue;
  const inputProps = { index };
  const composition = await selectComposition({ serveUrl, id: film.id, inputProps });
  const image = `films/.work/image/${film.id}.mp4`, sound = `films/.work/audio/${film.id}.wav`;
  if (!postersOnly) {
  await renderMedia({
    serveUrl, composition, inputProps, codec: "h264", outputLocation: image, muted: true,
    imageFormat: "jpeg", jpegQuality: 95, crf: 15, pixelFormat: "yuv420p", colorSpace: "bt709", x264Preset: "medium", concurrency: 7,
  });
  await ffmpeg("-i", image, "-i", sound, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", `films/masters/${film.id}.mp4`);
  await ffmpeg("-i", image, "-i", sound, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "25.5", "-maxrate", "3M", "-bufsize", "6M",
    "-pix_fmt", "yuv420p", "-g", "60", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", `public/films/${film.id}.mp4`);
  }
  const { buffer } = await renderStill({ serveUrl, composition: { ...composition, props: { index, clean: true } }, inputProps: { index, clean: true }, frame: film.posterFrame, output: null, imageFormat: "png" });
  await sharp(buffer).webp({ quality: 84 }).toFile(`public/films/${film.id}.webp`);
  const size = async (file) => `${((await stat(file)).size / 1048576).toFixed(1)} Mo`;
  console.log(`${film.id} : master ${await size(`films/masters/${film.id}.mp4`)}, web ${await size(`public/films/${film.id}.mp4`)}`);
}
