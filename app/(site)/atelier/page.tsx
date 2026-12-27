import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import PhotoGallery from "@/components/photo-gallery";
import { ContactBand } from "@/components/site-frame";
import { toGalleryItems } from "@/lib/gallery-items";
import { getAtelierMedia, mediaUrl } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Notre atelier & savoir-faire",
  description:
    "Découvrez le travail du bois à l’Atelier ZADAR : préparation, ajustage, assemblage et mise en place d’agencements sur mesure.",
  alternates: { canonical: "/atelier" },
};

export default function AtelierPage() {
  const { photos, groups: allGroups } = getAtelierMedia();
  const lead = photos[0];
  const processPhotos = photos.slice(1, 7);
  // Les vues déjà présentées plus haut ne sont pas répétées dans les carrousels.
  const shown = new Set(photos.slice(0, 7).map((photo) => photo.id));
  const groups = allGroups
    .map((group) => ({ ...group, images: group.images.filter((image) => !shown.has(image.id)) }))
    .filter((group) => group.images.length > 0);
  const bridge = photos[2] ?? lead;

  return (
    <>
      <section className="atelier-hero">
        <div className="atelier-hero-copy">
          <span className="eyebrow">Notre atelier & savoir-faire</span>
          <h1>Au cœur de la matière,<br /><em>la maîtrise du geste.</em></h1>
          <p>
            Le bois se travaille, se façonne et se révèle. Notre atelier est le
            lieu où les idées prennent forme, où la technique accompagne la
            créativité et où chaque détail trouve sa place.
          </p>
          <Link className="text-link" href="/contact#demande-de-devis">
            Échanger autour d’un projet <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {lead && (
          <figure className="atelier-hero-image" data-reveal>
            <Image
              src={mediaUrl(lead.path)}
              alt={lead.alt}
              width={lead.width}
              height={lead.height}
              priority
              sizes="(max-width: 800px) 100vw, 52vw"
            />
            <figcaption>Préparer la matière, ajuster chaque pièce.</figcaption>
          </figure>
        )}
      </section>

      <section className="atelier-principles section-pad">
        <div className="atelier-principle-heading" data-reveal>
          <span className="eyebrow">Le sur-mesure, concrètement</span>
          <h2>De la matière<br />à la <em>mise en place.</em></h2>
        </div>
        <div className="atelier-principles-list">
          <article data-reveal>
            <span>01</span>
            <h3>Préparer</h3>
            <p>Les éléments sont repérés, débités et ajustés en fonction du projet.</p>
          </article>
          <article data-reveal>
            <span>02</span>
            <h3>Assembler</h3>
            <p>Les pièces prennent forme ; les raccords et les alignements sont vérifiés.</p>
          </article>
          <article data-reveal>
            <span>03</span>
            <h3>Installer</h3>
            <p>L’agencement rejoint le lieu et s’intègre à ses contraintes réelles.</p>
          </article>
        </div>
      </section>

      <section className="atelier-gallery-section section-pad">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow">Le travail du bois</span>
            <h2>Le geste avant<br /><em>la finition.</em></h2>
          </div>
          <p>
            Une série de photographies d’atelier montre la préparation et
            l’assemblage d’éléments destinés à un agencement.
          </p>
        </div>
        <div className="atelier-process-grid">
          {processPhotos.map((photo, index) => (
            <figure key={photo.id} data-reveal>
              <Image
                src={mediaUrl(photo.path)}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 640px) 100vw, 33vw"
                loading="lazy"
              />
              <figcaption>
                <span>0{index + 2}</span>
                {photo.alt}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {groups.length > 0 && (
        <section className="gallery-page section-pad" aria-label="L’atelier en images">
          <div className="category-carousel-list">
            {groups.map((group) => (
              <PhotoGallery
                key={group.id}
                title={group.title}
                description={group.description}
                items={toGalleryItems(group.images)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="atelier-bridge section-pad">
        <div>
          <span className="eyebrow">De l’atelier à l’installation</span>
          <h2>Une même exigence,<br /><em>à chaque étape.</em></h2>
          <p>
            La fabrication et le chantier sont deux temps distincts d’un même
            projet. Les éléments préparés en atelier sont ensuite ajustés et
            mis en place dans leur environnement.
          </p>
          <Link className="button" href="/realisations">
            Voir les réalisations <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {bridge && (
          <Image
            src={mediaUrl(bridge.path)}
            alt="Éléments de menuiserie préparés avant leur mise en place"
            width={bridge.width}
            height={bridge.height}
            sizes="(max-width: 760px) 100vw, 44vw"
            loading="lazy"
          />
        )}
      </section>

      <ContactBand
        eyebrow="De la conception à la fabrication"
        title="Parlons matière et usages."
        body="Une pièce à fabriquer, un espace à organiser, un intérieur à transformer : décrivez-nous votre idée."
      />
    </>
  );
}
