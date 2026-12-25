import type { Metadata } from "next";
import { PageIntro } from "@/components/site-frame";
import PhotoGallery from "@/components/photo-gallery";
import { getGalleryCategories } from "@/lib/gallery-categories";
import { mediaUrl } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Galerie — Menuiserie, mobilier & agencement",
  description:
    "Explorez les photographies de l’Atelier ZADAR : menuiserie sur mesure, agencements, mobilier personnalisé et détails de réalisation.",
  alternates: { canonical: "/galerie" },
};

export default function GaleriePage() {
  const categories = getGalleryCategories();
  const totalPhotos = new Set(categories.flatMap((category) => category.items.map((item) => item.id)))
    .size;

  return (
    <>
      <PageIntro
        eyebrow="Le regard ZADAR"
        title="Le détail fait la différence."
        description="Matières, lignes, assemblages et finitions : parcourez les images des réalisations par savoir-faire."
      />
      <section className="gallery-page section-pad" aria-label="Galerie des réalisations">
        <div className="gallery-intro-row" data-reveal>
          <span className="eyebrow">Des images classées par sujet</span>
          <p>{totalPhotos} photographies · navigation horizontale</p>
        </div>
        <p className="gallery-classification-note">
          Les rubriques s’appuient sur les étiquettes visuelles déjà établies.
          Elles décrivent les sujets visibles ; une même image peut apparaître
          dans plusieurs savoir-faire.
        </p>
        <div className="category-carousel-list">
          {categories.map((category) => (
            <PhotoGallery
              key={category.id}
              title={category.title}
              description={category.description}
              items={category.items.map((asset, index) => ({
                id: `${category.id}-${asset.id}`,
                src: mediaUrl(asset.path),
                width: asset.width,
                height: asset.height,
                title: `${category.title} · ${String(index + 1).padStart(2, "0")}`,
                alt: `${category.title} — détail d’une réalisation de l’Atelier ZADAR`,
              }))}
            />
          ))}
        </div>
      </section>
    </>
  );
}
