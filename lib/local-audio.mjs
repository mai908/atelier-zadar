import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile, rm } from "node:fs/promises";

const execFileAsync = promisify(execFile);

export const frenchVoices = ["Marie"];

export function getWaveDurationSeconds(wav) {
  if (wav.toString("ascii", 0, 4) !== "RIFF" || wav.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error("La synthèse vocale n'a pas produit un fichier WAV valide.");
  }

  let offset = 12;
  let bytesPerSecond = 0;
  let dataSize = 0;

  while (offset + 8 <= wav.length) {
    const chunk = wav.toString("ascii", offset, offset + 4);
    const size = wav.readUInt32LE(offset + 4);
    if (chunk === "fmt " && size >= 16) bytesPerSecond = wav.readUInt32LE(offset + 16);
    if (chunk === "data") dataSize = Math.min(size, wav.length - offset - 8);
    offset += 8 + size + (size % 2);
    if (bytesPerSecond && dataSize) break;
  }

  if (!bytesPerSecond || !dataSize) {
    throw new Error("Impossible de lire la durée de la voix synthétisée.");
  }

  return dataSize / bytesPerSecond;
}

export async function synthesizeFrenchVoice(text, voice, outputPath) {
  const sourcePath = `${outputPath}.aiff`;

  try {
    await execFileAsync("say", ["-v", voice, "-r", "152", "-o", sourcePath, text]);
    await execFileAsync("afconvert", ["-f", "WAVE", "-d", "LEI16", "-o", outputPath, sourcePath]);
    const wav = await readFile(outputPath);
    return getWaveDurationSeconds(wav);
  } finally {
    await rm(sourcePath, { force: true });
  }
}
