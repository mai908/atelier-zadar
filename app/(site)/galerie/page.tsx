import type { Metadata } from "next";
import { PageIntro } from "@/components/site-frame";
import PhotoGallery from "@/components/photo-gallery";
import ProjectVideo from "@/components/project-video";
import FilmPlayer from "@/components/film-player";
import { films } from "@/lib/films.mjs";
import {
  getAtelierMedia,
  getSiteProjects,
  getStandalonePhotos,
  mediaUrl,
} from "@/lib/site-content";
import { toGalleryItems } from "@/lib/gallery-items";

export const metadata: Metadata = {
  title: "Galerie — Menuiserie, mobilier & agencement",
  description:
    "Explorez les photographies de l’Atelier ZADAR, projet par projet : agencements, mobilier sur mesure, chambres, entrées et travail en atelier.",
  alternates: { canonical: "/galerie" },
};

export default function GaleriePage() {
  const projects = getSiteProjects();
  const standalone = getStandalonePhotos();
  const { groups: workshopGroups } = getAtelierMedia();
  const videos = projects.filter((project) => project.video);
  const totalPhotos =
    projects.reduce((total, project) => total + project.images.length, 0) +
    standalone.length +
    workshopGroups.reduce((total, group) => total + group.images.length, 0);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": films.map((film) => ({
              "@type": "VideoObject",
              name: `${film.title} — Atelier ZADAR`,
              description: film.description,
              thumbnailUrl: `https://www.atelierzadar.fr${film.poster}`,
              contentUrl: `https://www.atelierzadar.fr${film.src}`,
              uploadDate: "2026-12-27",
              duration: `PT${film.seconds}S`,
              inLanguage: "fr",
              transcript: film.transcript,
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <PageIntro
        eyebrow="Le regard ZADAR"
        title="Le détail fait la différence."
        description="Matières, lignes, assemblages et finitions : parcourez les images, réalisation par réalisation."
      />
      <section className="films-section section-pad" id="films" aria-labelledby="films-titre">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow">Nos films</span>
            <h2 id="films-titre">
              Le savoir-faire <em>en images</em>
            </h2>
          </div>
          <p>Quatre films courts, à écouter avec le son. Sous-titres français disponibles.</p>
        </div>
        <div className="films-grid">
          {films.map((film, index) => (
            <article className="film-card" key={film.id} data-reveal>
              <FilmPlayer
                title={film.title}
                duration={film.duration}
                src={film.src}
                poster={film.poster}
                subtitles={film.subtitles}
                sizes="(max-width: 820px) 100vw, 44vw"
                eager={index < 2}
              />
              <span className="eyebrow">{film.eyebrow}</span>
              <h3>{film.title}</h3>
              <p>{film.description}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="gallery-page section-pad" aria-label="Galerie des réalisations">
        <div className="gallery-intro-row" data-reveal>
          <span className="eyebrow">Des images classées par projet</span>
          <p>{totalPhotos} photographies · navigation horizontale</p>
        </div>
        <div className="category-carousel-list">
          {projects.map((project) => (
            <PhotoGallery
              key={project.slug}
              title={project.title}
              description={project.shortDescription}
              href={`/realisations/${project.slug}`}
              items={toGalleryItems(project.images)}
            />
          ))}
          {standalone.length > 0 && (
            <PhotoGallery
              title="Salle d’eau, bois et marbre"
              description="Une colonne en bois à niche éclairée, face à un mur aux veines marquées."
              items={toGalleryItems(standalone)}
            />
          )}
          {workshopGroups.map((group) => (
            <PhotoGallery
              key={group.id}
              title={group.title}
              description={group.description}
              href="/atelier"
              linkLabel="Découvrir l’atelier"
              items={toGalleryItems(group.images)}
            />
          ))}
        </div>
      </section>
      {videos.map(
        (project) =>
          project.video && (
            <section className="project-film-section section-pad" key={project.slug}>
              <div className="section-heading" data-reveal>
                <div>
                  <span className="eyebrow">En vidéo</span>
                  <h2>Le projet <em>en mouvement</em></h2>
                </div>
                <p>{project.video.title}</p>
              </div>
              <ProjectVideo
                src={mediaUrl(project.video.path)}
                title={project.video.title}
                poster={mediaUrl(project.video.poster.path)}
                width={project.video.poster.width}
                height={project.video.poster.height}
              />
            </section>
          ),
      )}
    </>
  );
}
