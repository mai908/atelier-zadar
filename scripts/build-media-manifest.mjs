import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { captureInfo, createProjects } from "../lib/project-model.mjs";
import { manifestExclusionReason, mediaRoot } from "../lib/portfolio.mjs";
import {
  calculateQualityScore,
  hammingDistance,
  imageExtensions,
  selectRepresentatives,
  supportedImageExtensions,
  supportedVideoExtensions,
  videoExtensions,
} from "./media-analysis.mjs";

const projectRoot = process.cwd();
const publicRoot = path.join(projectRoot, "public");
const outputPath = path.join(publicRoot, "media-manifest.json");
const overridesPath = path.join(projectRoot, "data", "project-overrides.json");
const excludedDirectories = new Set([
  ".next",
  ".zadar-runtime",
  "zadar-runtime",
  "exports",
  // Films montés : gérés par lib/films.mjs, pas par le portfolio.
  "films",
  // Visuels de la page LinkedIn, appelés par leur adresse directe.
  "linkedin",
  "generated",
  ".vercel",
]);
const frameworkNames = new Set(["file.svg", "globe.svg", "next.svg", "vercel.svg", "window.svg"]);

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!excludedDirectories.has(entry.name) && !entry.name.startsWith(".")) {
        files.push(...(await walk(absolutePath)));
      }
    } else if (entry.isFile()) {
      files.push(absolutePath);
    }
  }

  return files;
}

async function sha256(filePath) {
  return new Promise((resolve, reject) => {
    const digest = createHash("sha256");
    const stream = createReadStream(filePath);
    stream.on("data", (chunk) => digest.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(digest.digest("hex")));
  });
}

async function differenceHash(filePath) {
  const { data } = await sharp(filePath, { failOn: "warning" })
    .rotate()
    .resize(9, 8, { fit: "fill" })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let hash = 0n;

  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const current = data[row * 9 + column];
      const next = data[row * 9 + column + 1];
      hash = (hash << 1n) | (current > next ? 1n : 0n);
    }
  }

  return hash.toString(16).padStart(16, "0");
}

function publicPath(filePath) {
  return path.relative(publicRoot, filePath).split(path.sep).join("/");
}

async function readOverrides() {
  try {
    return JSON.parse(await readFile(overridesPath, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return {};
    throw error;
  }
}

const allFiles = (await walk(publicRoot)).filter((filePath) => filePath !== outputPath);
const assets = [];
const excludedFiles = [];
const projectOverrides = await readOverrides();
let logoPath = null;

for (const filePath of allFiles) {
  const name = path.basename(filePath);
  const lowerName = name.toLowerCase();
  const extension = path.extname(lowerName);
  const relativePath = publicPath(filePath);
  const isLogo = /(logo|brand[\s_-]?mark)/i.test(name) || /zadar[\s_-]+logo/i.test(name);

  if (isLogo) {
    excludedFiles.push({ path: relativePath, reason: "brand-logo" });
    if (!logoPath && /zadar/i.test(name)) logoPath = relativePath;
    continue;
  }

  if (frameworkNames.has(lowerName) || relativePath.startsWith("_next/")) {
    excludedFiles.push({ path: relativePath, reason: "framework-asset" });
    continue;
  }

  const exclusionReason = relativePath === `${mediaRoot}/partage.jpg`
    ? "share-image"
    : manifestExclusionReason(relativePath);
  if (exclusionReason) {
    excludedFiles.push({ path: relativePath, reason: exclusionReason });
    continue;
  }

  const isImage = imageExtensions.has(extension);
  const isVideo = videoExtensions.has(extension);
  if (!isImage && !isVideo) continue;

  const fileStat = await stat(filePath);
  const { date: captureDate } = captureInfo(relativePath);
  const asset = {
    id: relativePath,
    path: relativePath,
    name,
    kind: isImage ? "image" : "video",
    extension,
    fileSize: fileStat.size,
    width: null,
    height: null,
    qualityScore: null,
    exactHash: await sha256(filePath),
    visualHash: null,
    similarTo: [],
    duplicateOf: null,
    renderable: isVideo,
    representative: false,
    issue: null,
    sourceFolder: path.posix.dirname(relativePath),
    captureDate,
    projectId: "",
    stage: "unclassified",
    comparisonAssetId: null,
  };

  if (isImage) {
    try {
      const metadata = await sharp(filePath, { failOn: "warning" }).metadata();
      const imageStats = await sharp(filePath, { failOn: "warning" }).stats();
      asset.width = metadata.width ?? null;
      asset.height = metadata.height ?? null;
      asset.visualHash = await differenceHash(filePath);
      asset.qualityScore = calculateQualityScore({
        width: asset.width ?? 0,
        height: asset.height ?? 0,
        entropy: imageStats.entropy,
        contrast: imageStats.channels.reduce((sum, channel) => sum + channel.stdev, 0) /
          Math.max(imageStats.channels.length, 1),
        fileSize: fileStat.size,
      });
      asset.renderable =
        supportedImageExtensions.has(extension) &&
        (metadata.format === "jpeg" || metadata.format === "png" || metadata.format === "webp");
      if (!asset.renderable) asset.issue = "Image format is not supported by the render pipeline.";
    } catch {
      asset.issue = "Image is damaged or could not be decoded; excluded from rendering.";
    }
  } else if (!supportedVideoExtensions.has(extension)) {
    asset.issue = "Video container is not supported by the render pipeline.";
    asset.renderable = false;
  }

  assets.push(asset);
}

const rankedImages = assets
  .filter((asset) => asset.kind === "image" && asset.renderable)
  .toSorted((left, right) => right.qualityScore - left.qualityScore);
const exactRepresentatives = new Map();
const uniqueImages = [];

for (const asset of rankedImages) {
  const exactMatch = exactRepresentatives.get(asset.exactHash);
  if (exactMatch) {
    asset.duplicateOf = exactMatch.path;
    continue;
  }

  const visualMatch = uniqueImages.find(
    (candidate) => hammingDistance(candidate.visualHash, asset.visualHash) <= 4,
  );
  if (visualMatch) {
    asset.similarTo.push(visualMatch.path);
    visualMatch.similarTo.push(asset.path);
  }

  exactRepresentatives.set(asset.exactHash, asset);
  uniqueImages.push(asset);
}

const seenVideoHashes = new Map();
for (const asset of assets.filter((candidate) => candidate.kind === "video")) {
  const exactMatch = seenVideoHashes.get(asset.exactHash);
  if (exactMatch) {
    asset.duplicateOf = exactMatch.path;
  } else {
    seenVideoHashes.set(asset.exactHash, asset);
  }
}

for (const representative of selectRepresentatives(uniqueImages)) {
  representative.representative = true;
}

const orderedAssets = assets.toSorted((left, right) => {
  if (left.representative !== right.representative) return left.representative ? -1 : 1;
  return (right.qualityScore ?? -1) - (left.qualityScore ?? -1);
});
const projects = createProjects(orderedAssets, projectOverrides);
const manifest = {
  generatedAt: new Date().toISOString(),
  logoPath,
  summary: {
    filesScanned: allFiles.length,
    imageCount: assets.filter((asset) => asset.kind === "image").length,
    videoCount: assets.filter((asset) => asset.kind === "video").length,
    renderableCount: assets.filter((asset) => asset.renderable).length,
    unsupportedCount: assets.filter((asset) => !asset.renderable).length,
    duplicateCount: assets.filter((asset) => asset.duplicateOf).length,
    similarCount: assets.reduce((count, asset) => count + asset.similarTo.length, 0) / 2,
    representativeCount: assets.filter((asset) => asset.representative).length,
    excludedLogoCount: excludedFiles.filter((file) => file.reason === "brand-logo").length,
    excludedFrameworkCount: excludedFiles.filter((file) => file.reason === "framework-asset").length,
  },
  excludedFiles,
  assets: orderedAssets,
  projects,
};

await writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(
  `Media manifest: ${manifest.summary.imageCount} images, ${manifest.summary.videoCount} videos, ` +
  `${manifest.summary.duplicateCount} duplicates, ${manifest.summary.unsupportedCount} unsupported, ` +
  `${manifest.summary.representativeCount} representatives. Logo: ${logoPath ?? "not found"}`,
);
