import type { MetadataRoute } from "next";
import { contentUpdated, pages } from "@/lib/business.mjs";
import { films } from "@/lib/films.mjs";
import { servicePath, services } from "@/lib/services.mjs";
import { getAtelierMedia, getSiteProjects, mediaUrl, type SiteImage } from "@/lib/site-content";
import { absolute } from "@/lib/structured-data.mjs";

const urls = (images: SiteImage[]) => images.map((image) => absolute(mediaUrl(image.path)));

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map(({ path, updated }) => ({
      url: absolute(path),
      lastModified: updated,
      ...(path === "/atelier" && { images: urls(getAtelierMedia().photos) }),
      ...(path === "/galerie" && {
        videos: films.map((film) => ({
          title: film.title,
          description: film.description,
          thumbnail_loc: absolute(film.poster),
          content_loc: absolute(film.src),
          duration: film.seconds,
        })),
      }),
    })),
    ...services.map(({ slug }) => ({ url: absolute(servicePath(slug)), lastModified: contentUpdated })),
    ...getSiteProjects().map((project) => ({
      url: absolute(`/realisations/${project.slug}`),
      lastModified: contentUpdated,
      images: urls(project.images),
    })),
  ];
}
