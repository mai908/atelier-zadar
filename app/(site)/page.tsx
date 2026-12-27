import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import ProjectCarousel from "@/components/project-carousel";
import FilmPlayer from "@/components/film-player";
import { films } from "@/lib/films.mjs";
import { getAtelierMedia, getSiteProjects, mediaUrl, type SiteImage } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Rénovation complète & aménagement intérieur sur mesure",
  description:
    "Atelier ZADAR, entreprise générale de rénovation et d’aménagement intérieur avec son propre atelier de menuiserie et de fabrication bois à Aulnay-sous-Bois.",
  alternates: { canonical: "/" },
};

const services = [
  {
    number: "01",
    title: "Rénovation intérieure",
    text: "De l’étude du lieu aux finitions, nous coordonnons les interventions nécessaires pour transformer votre intérieur avec cohérence, en tenant compte de ses usages et de ses contraintes.",
  },
  {
    number: "02",
    title: "Construction & aménagement",
    text: "Chaque projet résidentiel ou professionnel est préparé à l’échelle du lieu. Les savoir-faire réunis et la coordination du chantier assurent une continuité entre les étapes.",
  },
  {
    number: "03",
    title: "Agencement intérieur",
    text: "Rangements intégrés, espaces de travail et aménagements professionnels sont dessinés pour répondre aux besoins quotidiens et s’inscrire naturellement dans leur environnement.",
  },
  {
    number: "04",
    title: "Menuiserie & finitions",
    text: "Notre atelier bois donne forme aux menuiseries, au mobilier et aux détails sur mesure. Chaque pièce est préparée et ajustée selon les proportions du lieu et le projet.",
  },
];

const projectSteps = [
  ["01", "Étude des besoins", "Échanger sur le lieu, les usages et les objectifs afin de préciser le périmètre du projet."],
  ["02", "Préparation du projet", "Organiser les choix, les interventions et les éléments à fabriquer selon les contraintes identifiées."],
  ["03", "Coordination des travaux", "Faire avancer les différents corps d’intervention dans une séquence cohérente."],
  ["04", "Fabrication sur mesure", "Préparer et assembler à l’atelier les éléments de menuiserie et de mobilier prévus."],
  ["05", "Installation", "Mettre en place les ouvrages et les ajuster à leur environnement."],
  ["06", "Finitions", "Soigner les raccords, l’alignement et la présentation finale des espaces."],
];

export default function HomePage() {
  const mainFilm = films[0];
  const projects = getSiteProjects();
  const atelier = getAtelierMedia();
  const portfolioImages = projects.flatMap((project) => project.images);
  // Une image absente cède la place à la suivante ; la page reste toujours disponible.
  const pick = (file: string): SiteImage | undefined =>
    portfolioImages.find((image) => image.file === file) ?? portfolioImages[0];
  const heroImage = atelier.hero ?? portfolioImages[0];
  const hero = heroImage && mediaUrl(heroImage.path);
  const [workshopMain, workshopDetail] = atelier.photos;
  const detailMain = pick("etageres-courbes-detail");
  const detailSecondary = pick("niche-angle-bibliotheque");
  const ctaImage = pick("salon-mur-multimedia");

  return (
    <div className="home-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HomeAndConstructionBusiness",
            name: "Atelier ZADAR",
            url: "https://www.atelierzadar.fr",
            ...(hero && { image: `https://www.atelierzadar.fr${hero}` }),
            telephone: "+33611896762",
            email: "contact@atelierzadar.fr",
            address: {
              "@type": "PostalAddress",
              streetAddress: "24 rue Germain Planque",
              addressLocality: "Aulnay-sous-Bois",
              addressCountry: "FR",
            },
            knowsAbout: [
              "Rénovation complète",
              "Construction et aménagement",
              "Agencement intérieur",
              "Atelier de menuiserie intégré",
              "Fabrication bois sur mesure",
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />

      <section className="home-hero">
        {hero && (
          <Image
            className="home-hero-image"
            src={hero}
            alt={heroImage.alt}
            fill
            priority
            sizes="100vw"
          />
        )}
        <div className="home-hero-shade" />
        <div className="home-hero-content">
          <span className="hero-brand-name">ATELIER</span>
          <span className="hero-zadar-name">ZADAR</span>
          <span className="eyebrow eyebrow-light">
            Entreprise générale · Rénovation complète · Atelier bois intégré
          </span>
          <h1>
            L’art de transformer.
            <br />
            <em>L’excellence du sur-mesure.</em>
          </h1>
          <p>
            Atelier ZADAR, entreprise générale de rénovation et d’aménagement
            intérieur, pilote vos projets de la conception aux finitions. Notre
            équipe pluridisciplinaire coordonne les travaux et s’appuie sur son
            propre atelier de menuiserie et de fabrication bois pour concevoir
            agencements, rangements et mobilier sur mesure. Une vision
            d’ensemble, des savoir-faire réunis et une attention portée à
            chaque détail.
          </p>
          <div className="hero-actions">
            <Link className="button button-copper hero-primary-cta" href="/contact#demande-de-devis">
              DONNONS VIE À VOTRE PROJET <span aria-hidden="true">↗</span>
            </Link>
            <Link className="hero-text-link" href="/realisations">
              DÉCOUVRIR NOS RÉALISATIONS <span aria-hidden="true">↓</span>
            </Link>
          </div>
        </div>
        <div className="hero-side-note">
          <span>01</span>
          <i />
          <span>Rénovation · Agencement · Atelier</span>
        </div>
        <a className="hero-scroll" href="#vision">
          <span>Explorer</span>
          <i aria-hidden="true" />
        </a>
      </section>

      <section className="vision-section section-pad" id="vision">
        <div className="vision-heading" data-reveal>
          <span className="eyebrow">01 — Une vision globale</span>
          <h2>Une rénovation<br /><em>pensée dans son ensemble.</em></h2>
        </div>
        <div className="vision-copy" data-reveal>
          <p className="lead-copy">
            De la transformation d’un intérieur à la fabrication de ses éléments
            sur mesure, chaque décision participe à la cohérence du lieu.
          </p>
          <p>
            Atelier ZADAR intervient comme entreprise générale de rénovation et
            d’aménagement intérieur. Son équipe pluridisciplinaire accompagne
            les différentes étapes, coordonne les interventions et garde le
            projet lisible, du premier échange aux finitions.
          </p>
          <p>
            La présence d’un atelier de menuiserie intégré apporte une
            continuité rare entre l’idée, la fabrication et l’installation des
            ouvrages qui composent l’espace.
          </p>
          <Link className="text-link" href="/contact">
            Échangeons sur vos idées <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="films-section home-film section-pad" aria-labelledby="film-titre">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow">{mainFilm.eyebrow}</span>
            <h2 id="film-titre">
              Découvrez l’univers <em>Atelier Zadar</em>
            </h2>
          </div>
          <p>{mainFilm.description}</p>
        </div>
        <div data-reveal>
          <FilmPlayer
            featured
            title={mainFilm.title}
            duration={mainFilm.duration}
            src={mainFilm.src}
            poster={mainFilm.poster}
            subtitles={mainFilm.subtitles}
            sizes="(max-width: 1240px) 92vw, 1160px"
          />
        </div>
        <Link className="text-link films-more" href="/galerie#films">
          Voir nos quatre films <span aria-hidden="true">↗</span>
        </Link>
      </section>

      <section className="services-section section-pad" aria-labelledby="services-title">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow">02 — Des compétences réunies</span>
            <h2 id="services-title">Un projet.<br /><em>Les bons savoir-faire.</em></h2>
          </div>
          <p>
            Rénovation, construction, agencement et fabrication : les métiers
            s’articulent autour du projet pour assurer une réponse adaptée au
            lieu, à ses contraintes et à ses usages.
          </p>
        </div>
        <div className="service-list">
          {services.map((service) => (
            <article className="service-row" key={service.number} data-reveal>
              <span className="service-number">{service.number}</span>
              <h3>{service.title}</h3>
              <p>{service.text}</p>
              <span className="service-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="atelier-feature section-pad" aria-labelledby="atelier-signature-title">
        <div className="atelier-feature-images" data-reveal>
          <div className="atelier-image-main">
            {workshopMain && (
              <Image
                src={mediaUrl(workshopMain.path)}
                alt={workshopMain.alt}
                fill
                sizes="(max-width: 760px) 90vw, 46vw"
                loading="lazy"
              />
            )}
            <span className="image-note">Un atelier dédié à la fabrication bois</span>
          </div>
          <div className="atelier-image-detail">
            {workshopDetail && (
              <Image
                src={mediaUrl(workshopDetail.path)}
                alt={workshopDetail.alt}
                fill
                sizes="(max-width: 760px) 55vw, 24vw"
                loading="lazy"
              />
            )}
          </div>
        </div>
        <div className="atelier-feature-copy" data-reveal>
          <span className="eyebrow">03 — Notre atelier, notre signature</span>
          <h2 id="atelier-signature-title">
            La liberté de créer.<br /><em>La maîtrise de fabriquer.</em>
          </h2>
          <p>
            L’atelier de menuiserie est une composante à part entière de
            l’expertise ZADAR en rénovation. Il permet de concevoir et fabriquer
            des éléments adaptés au projet : rangements, mobilier et ouvrages
            d’agencement.
          </p>
          <p>
            Préparation de la matière, travail aux machines, ajustage et
            assemblage : la maîtrise de ces étapes donne de la liberté aux
            aménagements et permet de porter une attention particulière aux
            proportions, aux détails et aux finitions.
          </p>
          <Link className="button button-outline-light" href="/atelier">
            DÉCOUVRIR NOTRE ATELIER <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="featured-section section-pad" aria-labelledby="featured-title">
        <div className="section-heading featured-heading" data-reveal>
          <div>
            <span className="eyebrow">04 — Nos réalisations</span>
            <h2 id="featured-title">Des lieux transformés.<br /><em>Des détails façonnés.</em></h2>
          </div>
          <Link className="text-link" href="/realisations">
            TOUTES LES RÉALISATIONS <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <ProjectCarousel projects={projects} />
      </section>

      <section className="journey-section section-pad" aria-labelledby="journey-title">
        <div className="journey-intro" data-reveal>
          <span className="eyebrow">05 — De la conception aux finitions</span>
          <h2 id="journey-title">Chaque étape<br /><em>compte.</em></h2>
          <p>
            Une transformation réussie tient autant à la qualité d’exécution
            qu’à l’attention portée à son déroulement. Les étapes se précisent
            selon le lieu et le périmètre du projet.
          </p>
        </div>
        <ol className="journey-list">
          {projectSteps.map(([number, title, description]) => (
            <li key={number} data-reveal>
              <span>{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <i aria-hidden="true">↗</i>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="craftsmanship-detail-section section-pad"
        aria-labelledby="craftsmanship-detail-title"
      >
        <div className="detail-image-stack" data-reveal>
          {detailMain && (
            <figure className="detail-image-main">
              <Image
                src={mediaUrl(detailMain.path)}
                alt={detailMain.alt}
                width={detailMain.width}
                height={detailMain.height}
                sizes="(max-width: 820px) 90vw, 52vw"
                loading="lazy"
              />
              <figcaption>La justesse des lignes, jusque dans le détail.</figcaption>
            </figure>
          )}
          {detailSecondary && (
            <figure className="detail-image-secondary">
              <Image
                src={mediaUrl(detailSecondary.path)}
                alt={detailSecondary.alt}
                width={detailSecondary.width}
                height={detailSecondary.height}
                sizes="(max-width: 820px) 52vw, 25vw"
                loading="lazy"
              />
            </figure>
          )}
        </div>
        <div className="craftsmanship-detail-copy" data-reveal>
          <span className="eyebrow">06 — L’exigence du détail</span>
          <h2 id="craftsmanship-detail-title">
            La précision<br /><em>se lit dans la matière.</em>
          </h2>
          <p>
            Les proportions, les assemblages et les finitions donnent leur
            justesse aux espaces. Chaque choix se pense avec le lieu, les usages
            et les autres éléments du projet.
          </p>
          <p>
            Du premier tracé à la pose, l’atelier bois prolonge le travail de
            rénovation : les ouvrages sont conçus pour s’intégrer avec soin,
            plutôt que d’être ajoutés après coup.
          </p>
          <Link className="text-link" href="/realisations">
            Parcourir les réalisations <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="home-contact-cta">
        {ctaImage && (
          <Image src={mediaUrl(ctaImage.path)} alt="" fill sizes="100vw" loading="lazy" />
        )}
        <div className="home-contact-shade" />
        <div className="home-contact-copy" data-reveal>
          <span className="eyebrow eyebrow-light">07 — Parlons de votre projet</span>
          <h2>Transformons<br /><em>votre espace.</em></h2>
          <p>
            Une rénovation à envisager, un lieu à réorganiser ou un ouvrage à
            fabriquer ? Présentez-nous vos idées et les caractéristiques du lieu.
          </p>
          <div className="hero-actions">
            <Link className="button button-copper" href="/contact#demande-de-devis">
              DEMANDER UN DEVIS <span aria-hidden="true">↗</span>
            </Link>
            <a className="hero-text-link" href="tel:+33611896762">
              +33 6 11 89 67 62 <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
