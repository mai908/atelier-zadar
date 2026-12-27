// Génère les dérivés web du portfolio. Les originaux ne sont jamais modifiés.
import { execFile } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import {
  atelierFolder,
  atelierPhotos,
  mediaRoot,
  portfolioProjects,
  projectFolder,
  standaloneFolder,
  standalonePhotos,
} from "../lib/portfolio.mjs";

const run = promisify(execFile);
const publicRoot = path.join(process.cwd(), "public");
const force = process.argv.includes("--force");
let written = 0;

async function isCurrent(source, target) {
  if (force) return false;
  try {
    const [from, to] = await Promise.all([stat(source), stat(target)]);
    return to.mtimeMs >= from.mtimeMs;
  } catch {
    return false;
  }
}

// Balance des blancs des vues d'atelier : ramène la dominante bleu-violet des
// néons vers un gris neutre, sans modifier les bois ni les teintes chaudes.
async function neutralizeBlueCast(image, strength) {
  const { data, info } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += info.channels) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const excess = b - (r + g) / 2;
    if (excess <= 0) continue;
    const grey = 0.3 * r + 0.59 * g + 0.11 * b;
    const amount = strength * Math.min(1, excess / 18);
    data[i] = Math.round(r + (grey * 1.015 - r) * amount);
    data[i + 1] = Math.round(g + (grey - g) * amount);
    data[i + 2] = Math.round(b + (grey * 0.975 - b) * amount);
  }
  return sharp(data, { raw: info }).png().toBuffer();
}

async function convertPhoto(folder, photo) {
  const source = path.join(publicRoot, photo.source);
  const target = path.join(publicRoot, folder, `${photo.file}.webp`);
  if (await isCurrent(source, target)) return;
  await mkdir(path.dirname(target), { recursive: true });
  let image = sharp(source).rotate();
  if (photo.trimBottom) {
    // Horodatage incrusté par le téléphone : on recadre la bande basse, sans retouche.
    const { data, info } = await image.toBuffer({ resolveWithObject: true });
    const height = Math.round(info.height * (1 - photo.trimBottom));
    image = sharp(data).extract({ left: 0, top: 0, width: info.width, height });
  }
  if (photo.neutralize) image = sharp(await neutralizeBlueCast(image, photo.neutralize));
  await image
    .resize({ width: 2048, height: 2048, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86, effort: 6, smartSubsample: true })
    .toFile(target);
  written += 1;
}

async function convertVideo(folder, video) {
  const source = path.join(publicRoot, video.source);
  const target = path.join(publicRoot, folder, `${video.file}.mp4`);
  if (await isCurrent(source, target)) return;
  await mkdir(path.dirname(target), { recursive: true });
  // -an : le son capté sur le chantier n'est pas publié. faststart : lecture immédiate.
  await run("npx", [
    "--no-install", "remotion", "ffmpeg", "-v", "error", "-y", "-i", source,
    "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", target,
  ]);
  written += 1;
}

for (const project of portfolioProjects) {
  const folder = projectFolder(project.slug);
  for (const photo of project.photos) await convertPhoto(folder, photo);
  if (project.video) await convertVideo(folder, project.video);
}
for (const photo of standalonePhotos) await convertPhoto(standaloneFolder, photo);
for (const photo of atelierPhotos) await convertPhoto(atelierFolder, photo);

// Image de partage : recadrage réel de la photographie de couverture.
const lead = portfolioProjects[0];
const shareSource = path.join(publicRoot, lead.photos[0].source);
const shareTarget = path.join(publicRoot, mediaRoot, "partage.jpg");
if (!(await isCurrent(shareSource, shareTarget))) {
  await sharp(shareSource)
    .rotate()
    .extract({ left: 0, top: 460, width: 1280, height: 672 })
    .resize(1200, 630)
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(shareTarget);
  written += 1;
}

console.log(`Portfolio : ${written} fichier(s) optimisé(s).`);
