import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BeforeAfter from "@/components/before-after";
import PhotoGallery, { type GalleryItem } from "@/components/photo-gallery";
import ProjectVideo from "@/components/project-video";
import { ContactBand } from "@/components/site-frame";
import { JsonLd } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { projectSeo } from "@/lib/project-seo.mjs";
import { getService, servicePath } from "@/lib/services.mjs";
import {
  getSiteProject,
  getSiteProjects,
  mediaUrl,
  siteProjectSlugs,
} from "@/lib/site-content";
import { projectNodes, webPage } from "@/lib/structured-data.mjs";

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

  const { title, description } = projectSeo[slug];
  return pageMetadata({
    path: `/realisations/${slug}`,
    title,
    description,
    image: {
      url: mediaUrl(project.cover.path),
      width: project.cover.width,
      height: project.cover.height,
      alt: project.cover.alt,
    },
  });
}

export default async function RealisationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getSiteProject(slug);
  if (!project) notFound();

  const seo = projectSeo[slug];
  const path = `/realisations/${slug}`;
  const photos: GalleryItem[] = project.images.map((asset) => ({
    id: asset.id,
    src: mediaUrl(asset.path),
    width: asset.width,
    height: asset.height,
    title: asset.alt,
    alt: `${asset.alt} — ${project.title}`,
  }));
  const projects = getSiteProjects();
  const position = projects.findIndex((candidate) => candidate.slug === project.slug);
  const otherProjects = [1, 2]
    .map((offset) => projects[(position + offset) % projects.length])
    .filter((candidate) => candidate.slug !== project.slug);

  return (
    <article className="project-detail">
      <JsonLd
        nodes={[
          ...webPage({
            path, name: seo.title, description: seo.description,
            crumbs: [["/realisations", "Réalisations"], [path, project.title]],
            mainEntity: { "@id": projectNodes(project, seo)[0]["@id"] },
          }),
          ...projectNodes(project, seo),
        ]}
      />
      <section className="project-hero">
        <Image
          src={mediaUrl(project.cover.path)}
          alt={`${project.title} — ${project.shortDescription}`}
          width={project.cover.width}
          height={project.cover.height}
          priority
          sizes="100vw"
          style={{ objectPosition: project.heroPosition }}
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
          <ul className="project-highlights">
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
          <dl className="project-facts">
            <div><dt>Espace</dt><dd>{seo.space}</dd></div>
            <div><dt>Ouvrages</dt><dd>{seo.works}</dd></div>
            <div><dt>Matières visibles</dt><dd>{seo.materials}</dd></div>
            <div>
              <dt>Savoir-faire</dt>
              <dd>
                {seo.services.map((service) => (
                  <Link key={service} href={servicePath(service)}>{getService(service)?.name}</Link>
                ))}
              </dd>
            </div>
          </dl>
          <p className="project-image-count">
            {project.images.length} photographies{project.video ? " · 1 vidéo" : ""}
          </p>
        </div>
      </section>

      <section className="project-gallery-section section-pad">
        <PhotoGallery
          title="Images du projet"
          description="Vues d’ensemble et détails : ouvrez une image pour la parcourir en plein écran."
          items={photos}
        />
      </section>

      {project.comparison && (
        <section className="project-comparison-section section-pad">
          <div className="section-heading" data-reveal>
            <div>
              <span className="eyebrow">L’ouvrage prend forme</span>
              <h2>{project.comparison.title}</h2>
            </div>
            <p>{project.comparison.description}</p>
          </div>
          <BeforeAfter {...project.comparison} />
        </section>
      )}

      {project.video && (
        <section className="project-film-section section-pad">
          <div className="section-heading" data-reveal>
            <div>
              <span className="eyebrow">Vidéo</span>
              <h2>Le projet <em>en mouvement</em></h2>
            </div>
            <p>
              Une visite filmée sur le chantier, des rangements à l’entrée.
            </p>
          </div>
          <ProjectVideo
            src={mediaUrl(project.video.path)}
            title={project.video.title}
            poster={mediaUrl(project.video.poster.path)}
            width={project.video.poster.width}
            height={project.video.poster.height}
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
