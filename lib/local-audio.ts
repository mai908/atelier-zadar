import {
  frenchVoices as frenchVoicesImpl,
  getWaveDurationSeconds as getWaveDurationSecondsImpl,
  synthesizeFrenchVoice as synthesizeFrenchVoiceImpl,
} from "./local-audio.mjs";

export const frenchVoices = frenchVoicesImpl as readonly ["Marie"];
export type FrenchVoice = (typeof frenchVoices)[number];

export function getWaveDurationSeconds(wav: Buffer) {
  return getWaveDurationSecondsImpl(wav);
}

export function synthesizeFrenchVoice(text: string, voice: FrenchVoice, outputPath: string) {
  return synthesizeFrenchVoiceImpl(text, voice, outputPath);
}
