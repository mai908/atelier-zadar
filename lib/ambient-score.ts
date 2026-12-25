import { generateAmbientScore as generateAmbientScoreImpl } from "./ambient-score.mjs";

export function generateAmbientScore(durationSeconds: number, outputPath: string) {
  return generateAmbientScoreImpl(durationSeconds, outputPath);
}
