import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectCard from "@/components/project-card";
import { ContactBand, PageIntro } from "@/components/site-frame";
import { Breadcrumbs, FaqList, JsonLd } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { getService, servicePath, services } from "@/lib/services.mjs";
import { getAtelierMedia, getSiteProjects, mediaUrl, type SiteImage } from "@/lib/site-content";
import { faqNode, serviceNode, webPage } from "@/lib/structured-data.mjs";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

function findPhotos(references: string[]): SiteImage[] {
  const atelier = getAtelierMedia();
  const projects = getSiteProjects();
  return references.flatMap((reference) => {
    const [folder, file] = reference.split("/");
    const images = folder === "atelier" ? atelier.photos : projects.find(({ slug }) => slug === folder)?.images;
    return images?.find((image) => image.file === file) ?? [];
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = getService((await params).slug);
  if (!service) return { title: "Service" };
  const [photo] = findPhotos(service.photos);
  return pageMetadata({
    path: servicePath(service.slug),
    title: service.seoTitle,
    description: service.seoDescription,
    image: photo && { url: mediaUrl(photo.path), width: photo.width, height: photo.height, alt: photo.alt },
  });
}

export default async function ServicePage({ params }: Props) {
  const service = getService((await params).slug);
  if (!service) notFound();

  const path = servicePath(service.slug);
  const crumbs: [string, string][] = [["/services", "Services"], [path, service.name]];
  const photos = findPhotos(service.photos);
  const projects = getSiteProjects().filter(({ slug }) => service.projects.includes(slug));

  return (
    <>
      <JsonLd
        nodes={[
          ...webPage({
            path, name: service.seoTitle, description: service.seoDescription, crumbs,
            mainEntity: { "@id": serviceNode(service)["@id"] },
          }),
          serviceNode(service, photos[0] && mediaUrl(photos[0].path)),
          faqNode(path, service.faq),
        ]}
      />
      <Breadcrumbs crumbs={crumbs} />
      <PageIntro eyebrow="Nos services" title={service.title} description={service.answer} />

      <section className="service-detail section-pad">
        <div className="service-photos">
          {photos.map((photo, index) => (
            <figure key={photo.id}>
              <Image
                src={mediaUrl(photo.path)}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 820px) 100vw, 40vw"
                priority={index === 0}
              />
              <figcaption>{photo.alt}</figcaption>
            </figure>
          ))}
        </div>
        <div className="service-copy">
          {service.sections.map((section) => {
            const List = section.ordered ? "ol" : "ul";
            return (
              <section key={section.title}>
                <h2>{section.title}</h2>
                {section.text?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.list && <List>{section.list.map((item) => <li key={item}>{item}</li>)}</List>}
              </section>
            );
          })}
          <Link className="text-link" href="/atelier">
            Voir l’atelier et ses machines <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="portfolio-list section-pad" aria-labelledby="exemples-titre">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Réalisations</span>
              <h2 id="exemples-titre">Dans <em>nos projets</em></h2>
            </div>
          </div>
          <div className="featured-projects portfolio-projects">
            {projects.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} />)}
          </div>
        </section>
      )}

      <FaqList title={`${service.name} : vos questions`} questions={service.faq} />

      <nav className="related-services section-pad" aria-label="Services associés">
        <span className="eyebrow">À lire également</span>
        <ul>
          {service.related.map((slug) => {
            const related = getService(slug);
            return related && <li key={slug}><Link href={servicePath(slug)}>{related.name}</Link></li>;
          })}
          <li><Link href="/zone-intervention">Zone d’intervention</Link></li>
          <li><Link href="/questions-frequentes">Questions fréquentes</Link></li>
        </ul>
      </nav>
      <ContactBand />
    </>
  );
}
