import manifestData from "../public/media-manifest.json";
import type { MediaAsset, MediaManifest } from "./media-types";
import {
  getAtelierMedia as getAtelierMediaImpl,
  getSiteProjects as getSiteProjectsImpl,
  getStandalonePhotos as getStandalonePhotosImpl,
} from "./site-content.mjs";

export { mediaUrl } from "./media-url";

export type SiteImage = Omit<MediaAsset, "width" | "height"> & {
  width: number;
  height: number;
  file: string;
  alt: string;
};

export type SiteProject = {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  shortDescription: string;
  highlights: string[];
  heroPosition: string;
  images: SiteImage[];
  cover: SiteImage;
  comparison?: {
    before: SiteImage;
    after: SiteImage;
    beforeLabel: string;
    afterLabel: string;
    title: string;
    description: string;
  };
  video?: { path: string; title: string; poster: SiteImage };
};

const manifest = manifestData as unknown as MediaManifest;
const siteProjects = getSiteProjectsImpl(manifest) as unknown as SiteProject[];

export const siteProjectSlugs = siteProjects.map(({ slug }) => slug);

export function getSiteProjects(): SiteProject[] {
  return siteProjects;
}

export function getSiteProject(slug: string): SiteProject | undefined {
  return siteProjects.find((project) => project.slug === slug);
}

export function getStandalonePhotos(): SiteImage[] {
  return getStandalonePhotosImpl(manifest) as unknown as SiteImage[];
}

export type AtelierMedia = {
  hero: SiteImage | undefined;
  photos: SiteImage[];
  groups: { id: string; title: string; description: string; images: SiteImage[] }[];
};

export function getAtelierMedia(): AtelierMedia {
  return getAtelierMediaImpl(manifest) as unknown as AtelierMedia;
}
