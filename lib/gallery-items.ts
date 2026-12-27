import type { GalleryItem } from "@/components/photo-gallery";
import { mediaUrl } from "./media-url";
import type { SiteImage } from "./site-content";

export function toGalleryItems(images: SiteImage[]): GalleryItem[] {
  return images.map((image) => ({
    id: image.id,
    src: mediaUrl(image.path),
    width: image.width,
    height: image.height,
    title: image.alt,
    alt: `${image.alt} — Atelier ZADAR`,
  }));
}
