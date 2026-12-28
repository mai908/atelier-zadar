import ProjectCard from "@/components/project-card";
import { ContactBand, PageIntro } from "@/components/site-frame";
import { getSiteProjects } from "@/lib/site-content";
import { JsonLd } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { itemList, webPage } from "@/lib/structured-data.mjs";

const path = "/realisations";
const title = "Réalisations : agencement et mobilier sur mesure";
const description =
  "Découvrez les réalisations de l’Atelier ZADAR : salons, chambres, entrées, espaces de travail, mobilier et rangements sur mesure.";
const crumbs: [string, string][] = [[path, "Réalisations"]];

export const metadata = pageMetadata({ path, title, description });

export default function RealisationsPage() {
  const projects = getSiteProjects();

  return (
    <>
      <JsonLd nodes={webPage({ path, name: title, description, crumbs, type: "CollectionPage", mainEntity: itemList(projects.map(({ slug, title }) => [`/realisations/${slug}`, title])) })} />
      <PageIntro
        eyebrow="Le portfolio ZADAR"
        title="Des espaces singuliers, des réalisations sur mesure."
        description="Salons, chambres, entrées et espaces de travail : chaque réalisation répond à un lieu, à des usages et à une intention."
      />
      <section className="portfolio-list section-pad" aria-label="Réalisations">
        <div className="portfolio-intro" data-reveal>
          <span className="eyebrow">Sélection de projets</span>
          <p>
            Une sélection de réalisations documentées en images, présentées dans
            leur propre contexte.
          </p>
        </div>
        <div className="featured-projects portfolio-projects">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={index}
              priority={index < 2}
            />
          ))}
        </div>
      </section>
      <ContactBand
        eyebrow="Votre lieu, votre projet"
        title="Imaginons la suite."
        body="Décrivez-nous le lieu et les travaux envisagés. Nous prendrons le temps d’en parler."
      />
    </>
  );
}
