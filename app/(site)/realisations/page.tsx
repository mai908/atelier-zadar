import type { Metadata } from "next";
import ProjectCard from "@/components/project-card";
import { ContactBand, PageIntro } from "@/components/site-frame";
import { getSiteProjects } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Nos réalisations — Menuiserie & agencement",
  description:
    "Découvrez les réalisations de l’Atelier ZADAR : agencements de boutiques et restaurants, menuiseries intérieures, mobilier et rangements sur mesure.",
  alternates: { canonical: "/realisations" },
};

export default function RealisationsPage() {
  const projects = getSiteProjects();

  return (
    <>
      <PageIntro
        eyebrow="Le portfolio ZADAR"
        title="Des espaces singuliers, des réalisations sur mesure."
        description="Boutiques, lieux de restauration et intérieurs résidentiels : chaque réalisation répond à un lieu, à des usages et à une intention."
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
