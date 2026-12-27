// Prépare les sources des films dans films/.work (jamais versionné) :
// photographies étalonnées en 2400 px, images de la vidéo, logo et polices.
import { execFile } from "node:child_process";
import { copyFile, mkdir, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import {
  atelierFolder, atelierPhotos, portfolioProjects, projectFolder, standaloneFolder, standalonePhotos,
} from "../lib/portfolio.mjs";
import { films } from "./timelines.mjs";

const run = promisify(execFile);
const out = path.resolve("films/.work/public");
await mkdir(path.join(out, "photos"), { recursive: true });
await mkdir(path.join(out, "video"), { recursive: true });
await mkdir(path.join(out, "fonts"), { recursive: true });

// Les deux entrées « entree-banc-et-rangements » proviennent de projets distincts :
// le film 04 utilise celle de l'intérieur sous les toits.
const files = new Map();
for (const photo of atelierPhotos) files.set(photo.file, `${atelierFolder}/${photo.file}.webp`);
for (const photo of standalonePhotos) files.set(photo.file, `${standaloneFolder}/${photo.file}.webp`);
for (const project of [...portfolioProjects].sort((a) => (a.slug === "interieur-sous-les-toits" ? 1 : -1))) {
  for (const photo of project.photos) files.set(photo.file, `${projectFolder(project.slug)}/${photo.file}.webp`);
}

// Étalonnage commun : bleus calmés, ombres noyer, hautes lumières champagne.
function grade(data, channels) {
  for (let i = 0; i < data.length; i += channels) {
    let r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const cold = Math.max(0, b - Math.max(r, g));
    const calm = Math.min(0.55, cold * 2.4);
    r += (y - r) * calm; g += (y - g) * calm; b += (y - b) * calm;
    const violet = Math.max(0, Math.min(r, b) - g);
    if (violet > 0.012) { r -= violet * 0.6; b -= violet * 0.75; g += violet * 0.12; }
    const curve = (v) => v + 0.1 * (v - 0.5) * (1 - Math.abs(2 * v - 1));
    r = curve(r); g = curve(g); b = curve(b);
    const shadow = (1 - y) * (1 - y) * 0.028, light = y * y * 0.02;
    data[i] = 255 * Math.min(1, Math.max(0, r + shadow + light));
    data[i + 1] = 255 * Math.min(1, Math.max(0, g + shadow * 0.72 + light * 0.45));
    data[i + 2] = 255 * Math.min(1, Math.max(0, b + shadow * 0.52 - light * 0.7));
  }
}

const wanted = new Set(films.flatMap((film) => film.shots.flatMap((shot) =>
  [shot.photo, shot.after, ...(shot.items ?? []).map((item) => item.photo)].filter(Boolean))));
const sizes = {};
const queue = [...wanted];
await Promise.all(Array.from({ length: 5 }, async () => {
  while (queue.length) {
    const name = queue.pop();
    const source = files.get(name);
    if (!source) throw new Error(`Photographie inconnue : ${name}`);
    const { data, info } = await sharp(path.join("public", source))
      .resize({ width: 2400, kernel: "lanczos3" }).sharpen({ sigma: 1.1, m1: 0.4, m2: 1.1 })
      .removeAlpha().raw().toBuffer({ resolveWithObject: true });
    grade(data, info.channels);
    await sharp(data, { raw: info }).jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
      .toFile(path.join(out, "photos", `${name}.jpg`));
    sizes[name] = [info.width, info.height];
  }
}));
await writeFile("films/sizes.json", `${JSON.stringify(Object.fromEntries(Object.entries(sizes).sort()))}\n`);

const video = "public/media/realisations/interieur-sous-les-toits/visite-de-chantier.mp4";
if ((await readdir(path.join(out, "video"))).length < 900) {
  await run("npx", ["--no-install", "remotion", "ffmpeg", "-y", "-v", "error", "-ss", "8", "-i", video,
    "-t", "32", "-an", "-vf", "scale=720:-2:flags=lanczos", "-q:v", "3", path.join(out, "video", "f%04d.jpg")]);
  // Même étalonnage que les photographies ; le jaune-vert des LED filmées est ramené au champagne.
  const frames = await readdir(path.join(out, "video"));
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (frames.length) {
      const file = path.join(out, "video", frames.pop());
      const { data, info } = await sharp(file).modulate({ saturation: 0.78 }).recomb([[1.03, 0, 0], [0, 0.965, 0], [0, 0, 1.02]])
        .sharpen({ sigma: 1 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      grade(data, info.channels);
      await sharp(data, { raw: info }).jpeg({ quality: 92 }).toFile(`${file}.tmp`);
      await rename(`${file}.tmp`, file);
    }
  }));
}
await copyFile("public/media/marque/zadar-logo-fond-sombre.png", path.join(out, "logo.png"));
console.log(`${wanted.size} photographies étalonnées, ${(await readdir(path.join(out, "video"))).length} images vidéo.`);
