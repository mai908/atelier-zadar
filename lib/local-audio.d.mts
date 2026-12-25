export const frenchVoices: readonly ["Marie"];
export type FrenchVoice = (typeof frenchVoices)[number];
export function getWaveDurationSeconds(wav: Buffer): number;
export function synthesizeFrenchVoice(
  text: string,
  voice: FrenchVoice,
  outputPath: string,
): Promise<number>;
