export const imageExtensions = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".bmp",
  ".gif",
  ".heic",
  ".tif",
  ".tiff",
]);
export const supportedImageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);
export const supportedVideoExtensions = new Set([".mp4", ".m4v", ".webm"]);
export const videoExtensions = new Set([
  ...supportedVideoExtensions,
  ".3gp",
  ".avi",
  ".mkv",
  ".mov",
  ".mpeg",
  ".mpg",
  ".mts",
  ".m2ts",
  ".ogv",
  ".wmv",
]);

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function calculateQualityScore({ width, height, entropy, contrast, fileSize }) {
  const resolution = clamp((Math.sqrt(width * height) - 800) / 2200, 0, 1) * 40;
  const detail = clamp(entropy / 7, 0, 1) * 28;
  const contrastScore = clamp((contrast - 12) / 72, 0, 1) * 22;
  const sizeScore = clamp(Math.log2(Math.max(fileSize, 1) / 100_000) / 4, 0, 1) * 10;

  return Math.round(resolution + detail + contrastScore + sizeScore);
}

export function hammingDistance(left, right) {
  let value = BigInt(`0x${left}`) ^ BigInt(`0x${right}`);
  let bits = 0;

  while (value > 0n) {
    bits += Number(value & 1n);
    value >>= 1n;
  }

  return bits;
}

export function selectRepresentatives(assets, { threshold = 4, limit = 48 } = {}) {
  const ranked = assets
    .filter((asset) => asset.renderable && asset.kind === "image" && asset.visualHash)
    .toSorted((left, right) => right.qualityScore - left.qualityScore);
  const representatives = [];
  const representedGroups = new Set();

  for (const asset of ranked) {
    if (representatives.length >= limit) break;
    const group = asset.path.replace(/ \d+(?=\.[^.]+$)/, "");
    if (representedGroups.has(group)) continue;
    const nearMatch = representatives.find(
      (candidate) => hammingDistance(candidate.visualHash, asset.visualHash) <= threshold,
    );

    if (!nearMatch) {
      representatives.push(asset);
      representedGroups.add(group);
    }
  }

  return representatives;
}
