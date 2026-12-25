import type { FilmDurationSetting } from "./media-types";

export const FPS: number;
export const SECONDS_PER_IMAGE: number;
export const MIN_AUTO_DURATION_SECONDS: number;
export const MIN_CUSTOM_DURATION_SECONDS: number;
export const MAX_CUSTOM_DURATION_SECONDS: number;

export function getFilmDurationSeconds(
  setting: FilmDurationSetting,
  mediaCount: number,
  customSeconds?: number,
): number;
export function getFilmDurationFrames(
  setting: FilmDurationSetting,
  mediaCount: number,
  customSeconds?: number,
): number;
