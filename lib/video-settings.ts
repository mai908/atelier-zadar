export {
  FPS,
  SECONDS_PER_IMAGE,
  MIN_AUTO_DURATION_SECONDS,
  MIN_CUSTOM_DURATION_SECONDS,
  MAX_CUSTOM_DURATION_SECONDS,
} from "./video-settings.mjs";
import {
  getFilmDurationFrames as getFilmDurationFramesImpl,
  getFilmDurationSeconds as getFilmDurationSecondsImpl,
} from "./video-settings.mjs";
import type { FilmDurationSetting } from "./media-types";

export function getFilmDurationSeconds(
  setting: FilmDurationSetting,
  mediaCount: number,
  customSeconds?: number,
) {
  return getFilmDurationSecondsImpl(setting, mediaCount, customSeconds);
}

export function getFilmDurationFrames(
  setting: FilmDurationSetting,
  mediaCount: number,
  customSeconds?: number,
) {
  return getFilmDurationFramesImpl(setting, mediaCount, customSeconds);
}
