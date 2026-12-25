import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PhotoGallery, { type GalleryItem } from "@/components/photo-gallery";
import ProjectVideo from "@/components/project-video";
import { ContactBand } from "@/components/site-frame";
import {
  getSiteProject,
  getSiteProjects,
  mediaUrl,
  siteProjectSlugs,
} from "@/lib/site-content";

export function generateStaticParams() {
  return siteProjectSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getSiteProject(slug);
  if (!project) return { title: "Réalisation" };

  return {
    title: `${project.title} — ${project.eyebrow}`,
    description: project.shortDescription,
    alternates: { canonical: `/realisations/${project.slug}` },
    openGraph: {
      title: `${project.title} | Atelier ZADAR`,
      description: project.shortDescription,
      images: [
        {
          url: mediaUrl(project.cover.path),
          width: project.cover.width,
          height: project.cover.height,
          alt: `${project.title} — vue de l’agencement`,
        },
      ],
    },
  };
}

export default async function RealisationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getSiteProject(slug);
  if (!project) notFound();

  const photos: GalleryItem[] = project.images.map((asset, index) => ({
    id: asset.id,
    kind: "image",
    src: mediaUrl(asset.path),
    width: asset.width,
    height: asset.height,
    title: `${project.title} · photographie ${String(index + 1).padStart(2, "0")}`,
    alt: `${project.title} — vue ${index + 1} de l’agencement et de ses détails`,
    categories: project.categories,
  }));
  const otherProjects = getSiteProjects()
    .filter((candidate) => candidate.slug !== project.slug)
    .slice(0, 2);

  return (
    <article className="project-detail">
      <section className="project-hero">
        <Image
          src={mediaUrl(project.cover.path)}
          alt={`${project.title} — ${project.shortDescription}`}
          width={project.cover.width}
          height={project.cover.height}
          priority
          sizes="100vw"
        />
        <div className="project-hero-shade" />
        <div className="project-hero-content">
          <Link href="/realisations" className="back-link">
            <span aria-hidden="true">←</span> Nos réalisations
          </Link>
          <span className="eyebrow eyebrow-light">{project.eyebrow}</span>
          <h1>{project.title}</h1>
          <p>{project.shortDescription}</p>
        </div>
      </section>

      <section className="project-story section-pad">
        <div className="project-story-index" data-reveal>
          <span className="eyebrow">Le projet</span>
          <span className="story-number">0{siteProjectSlugs.indexOf(project.slug) + 1}</span>
        </div>
        <div className="project-story-copy" data-reveal>
          <h2>Une réponse juste<br /><em>au lieu et à ses usages.</em></h2>
          <p>{project.description}</p>
          <p className="project-image-count">
            {project.sourceImageCount} photographies · série présentée dans l’ordre chronologique
          </p>
        </div>
      </section>

      <section className="project-gallery-section section-pad">
        <PhotoGallery
          title="Images du projet"
          description="Les vues restent rattachées à cette réalisation et suivent l’ordre chronologique."
          items={photos}
        />
      </section>

      {project.externalVideo && (
        <section className="project-film-section section-pad">
          <div className="section-heading" data-reveal>
            <div>
              <span className="eyebrow">Vidéo du site officiel</span>
              <h2>Le projet <em>en mouvement</em></h2>
            </div>
            <p>
              Lecture à la demande de la vidéo déjà publiée sur le site officiel
              de l’Atelier ZADAR.
            </p>
          </div>
          <ProjectVideo
            src={project.externalVideo.src}
            title={project.externalVideo.title}
            poster={mediaUrl(project.cover.path)}
            width={project.cover.width}
            height={project.cover.height}
          />
        </section>
      )}

      <section className="related-projects section-pad">
        <div className="section-heading">
          <div>
            <span className="eyebrow">À découvrir également</span>
            <h2>Autres <em>réalisations</em></h2>
          </div>
        </div>
        <div className="featured-projects">
          {otherProjects.map((related) => (
            <article className="related-project" key={related.slug}>
              <Link href={`/realisations/${related.slug}`}>
                <Image
                  src={mediaUrl(related.cover.path)}
                  alt={`${related.title} — ${related.shortDescription}`}
                  width={related.cover.width}
                  height={related.cover.height}
                  sizes="(max-width: 720px) 100vw, 45vw"
                  loading="lazy"
                />
                <span className="eyebrow">{related.eyebrow}</span>
                <strong>{related.title}</strong>
                <span className="related-arrow" aria-hidden="true">↗</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <ContactBand
        eyebrow="Un projet en tête ?"
        title="Parlons de votre espace."
        body="Partagez vos premières idées et les caractéristiques du lieu."
      />
    </article>
  );
}
