import type { Metadata } from "next";

type ShareImage = { url: string; width: number; height: number; alt: string };
const defaultImage: ShareImage = {
  url: "/media/partage.jpg",
  width: 1200,
  height: 630,
  alt: "Bar sur mesure en bois et pierre, agencement Atelier ZADAR",
};

/** Titre, description, adresse canonique et aperçu de partage propres à chaque page. */
export function pageMetadata({ path, title, description, image = defaultImage }: {
  path: string;
  title: string;
  description: string;
  image?: ShareImage;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "fr_FR", siteName: "Atelier ZADAR", url: path, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
