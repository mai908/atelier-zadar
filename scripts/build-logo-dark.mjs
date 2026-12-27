// Décline le logo original pour les fonds sombres, sans toucher à sa géométrie :
// seuls les tons foncés sont éclaircis (champagne) et le halo diffus est retiré.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.join(process.cwd(), "public");
const { data, info } = await sharp(path.join(root, " ZADAR logo.png"))
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const smoothstep = (from, to, value) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a.map((channel, index) => channel + (b[index] - channel) * t);
const LIGHT = [246, 229, 202];
const CHAMPAGNE = [217, 183, 140];
const SATIN = [176, 137, 95];
const WALNUT = [104, 78, 62];

for (let y = 0; y < info.height; y += 1) {
  for (let x = 0; x < info.width; x += 1) {
    const i = (y * info.width + x) * 4;
    data[i + 3] = Math.round(255 * smoothstep(105, 235, data[i + 3]));
    if (data[i + 3] === 0) continue;

    const luminance = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    const darkness = 1 - smoothstep(48, 104, luminance);
    if (darkness === 0) continue;

    const radius = Math.hypot(x - 612, y - 632);
    const isRing = radius > 424 && (y < 765 || y > 880);
    let tone;
    if (isRing || y > 880) {
      tone = WALNUT;
    } else if (y > 808) {
      tone = mix(LIGHT, CHAMPAGNE, 0.35);
    } else if (y > 612) {
      const t = (y - 625) / 172;
      tone = t < 0.5 ? mix(LIGHT, CHAMPAGNE, t * 2) : mix(CHAMPAGNE, SATIN, (t - 0.5) * 1.1);
    } else {
      tone = mix(CHAMPAGNE, SATIN, 0.35);
    }
    const relief = 0.9 + Math.min(0.22, luminance / 260);
    for (let channel = 0; channel < 3; channel += 1) {
      const lifted = Math.min(255, tone[channel] * relief);
      data[i + channel] = Math.round(data[i + channel] * (1 - darkness) + lifted * darkness);
    }
  }
}

const target = path.join(root, "media", "marque");
await mkdir(target, { recursive: true });
const logo = sharp(data, { raw: info });
await logo.clone().png({ compressionLevel: 9 }).toFile(path.join(target, "zadar-logo-fond-sombre.png"));
await logo.clone().webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(target, "zadar-logo-fond-sombre.webp"));
console.log("Logo pour fond sombre généré.");
