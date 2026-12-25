import manifestData from "../public/media-manifest.json";
import type { MediaAsset, MediaManifest } from "./media-types";
import {
  getAtelierPhotos as getAtelierPhotosImpl,
  getSiteProjects as getSiteProjectsImpl,
  siteProjectDefinitions,
} from "./site-content.mjs";

export type SiteImage = Omit<MediaAsset, "width" | "height"> & {
  width: number;
  height: number;
};

export type SiteProject = {
  slug: string;
  sourceProjectId: string;
  title: string;
  eyebrow: string;
  description: string;
  shortDescription: string;
  coverId: string;
  categories: string[];
  externalVideo?: { src: string; title: string };
  images: SiteImage[];
  cover: SiteImage;
  sourceImageCount: number;
};

const manifest = manifestData as MediaManifest;

export const siteProjectSlugs = (siteProjectDefinitions as Array<{ slug: string }>).map(
  ({ slug }) => slug,
);

export function getSiteProjects(): SiteProject[] {
  return getSiteProjectsImpl(manifest) as SiteProject[];
}

export function getSiteProject(slug: string): SiteProject | undefined {
  return getSiteProjects().find((project) => project.slug === slug);
}

export function getAtelierPhotos(): SiteImage[] {
  return getAtelierPhotosImpl(manifest) as SiteImage[];
}

export function mediaUrl(assetPath: string): string {
  return `/${assetPath.split("/").map(encodeURIComponent).join("/")}`;
}
