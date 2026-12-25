import manifestData from "../public/media-manifest.json";
import visualAnalysis from "../data/visual-analysis.json";
import type { MediaManifest } from "./media-types";
import type { SiteImage } from "./site-content";
import {
  createGalleryCategories as createGalleryCategoriesImpl,
  galleryCategoryDefinitions,
} from "./gallery-categories.mjs";

export type GalleryCategory = {
  id: string;
  title: string;
  description: string;
  items: SiteImage[];
};

export function getGalleryCategories(): GalleryCategory[] {
  return createGalleryCategoriesImpl(
    manifestData as MediaManifest,
    visualAnalysis,
  ) as GalleryCategory[];
}

export const galleryCategoryTitles = (
  galleryCategoryDefinitions as Array<{ id: string; title: string }>
).map(({ id, title }) => ({ id, title }));
