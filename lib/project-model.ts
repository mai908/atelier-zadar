import { createProjects as createProjectsImpl, applyProjectOverrides as applyProjectOverridesImpl, captureInfo as captureInfoImpl, filmStyles as filmStylesImpl, projectStages as projectStagesImpl } from "./project-model.mjs";
import type { FilmStyle, MediaAsset, MediaManifest, MediaProject, MediaStage } from "./media-types";

export type ProjectOverrides = {
  projects?: Record<string, { name: string; style?: FilmStyle; created?: boolean }>;
  assetProjects?: Record<string, string>;
  assetStages?: Record<string, MediaStage>;
  comparisons?: Record<string, string>;
  approvedProjects?: Record<string, boolean>;
};

export const projectStages = projectStagesImpl as ReadonlyArray<{ id: MediaStage; label: string }>;
export const filmStyles = filmStylesImpl as ReadonlyArray<{ id: FilmStyle; label: string }>;

export function captureInfo(assetPath: string) {
  return captureInfoImpl(assetPath) as { date: string | null; sortKey: string | null };
}

export function createProjects(assets: MediaAsset[], overrides: ProjectOverrides = {}) {
  return createProjectsImpl(assets, overrides) as MediaProject[];
}

export function applyProjectOverrides(
  manifest: MediaManifest,
  overrides: ProjectOverrides = {},
) {
  return applyProjectOverridesImpl(manifest, overrides) as MediaManifest;
}
