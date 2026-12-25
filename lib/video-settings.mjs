export const FPS = 30;
export const SECONDS_PER_IMAGE = 2.4;
export const MIN_AUTO_DURATION_SECONDS = 30;
export const MIN_CUSTOM_DURATION_SECONDS = 30;
export const MAX_CUSTOM_DURATION_SECONDS = 60;

export function getFilmDurationSeconds(setting, mediaCount, customSeconds) {
  if (setting === "auto") {
    const duration = Math.max(MIN_AUTO_DURATION_SECONDS, Math.ceil(mediaCount * SECONDS_PER_IMAGE));
    if (duration > MAX_CUSTOM_DURATION_SECONDS) {
      throw new RangeError(
        `La sélection nécessite ${duration} secondes. Réduisez les médias retenus pour rester sous ${MAX_CUSTOM_DURATION_SECONDS} secondes.`,
      );
    }
    return duration;
  }
  if (setting === "custom") {
    if (
      typeof customSeconds !== "number" ||
      !Number.isInteger(customSeconds) ||
      customSeconds < MIN_CUSTOM_DURATION_SECONDS ||
      customSeconds > MAX_CUSTOM_DURATION_SECONDS
    ) {
      throw new RangeError(
        `La durée personnalisée doit être comprise entre ${MIN_CUSTOM_DURATION_SECONDS} et ${MAX_CUSTOM_DURATION_SECONDS} secondes.`,
      );
    }
    return customSeconds;
  }

  return setting;
}

export function getFilmDurationFrames(setting, mediaCount, customSeconds) {
  return getFilmDurationSeconds(setting, mediaCount, customSeconds) * FPS;
}
