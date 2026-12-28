import Link from "next/link";
import { ContactBand, PageIntro } from "@/components/site-frame";
import { Breadcrumbs, JsonLd } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { servicePath, services } from "@/lib/services.mjs";
import { itemList, webPage } from "@/lib/structured-data.mjs";

const path = "/services";
const title = "Menuiserie, mobilier et rénovation sur mesure";
const description =
  "Huit savoir-faire réunis dans un même atelier : menuiserie, mobilier, rangements, agencement et rénovation intérieure, à Paris et en Île-de-France.";
const crumbs: [string, string][] = [[path, "Services"]];

export const metadata = pageMetadata({ path, title, description });

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        nodes={webPage({
          path, name: title, description, crumbs, type: "CollectionPage",
          mainEntity: itemList(services.map(({ slug, name }) => [servicePath(slug), name])),
        })}
      />
      <Breadcrumbs crumbs={crumbs} />
      <PageIntro
        eyebrow="Nos services"
        title="Concevoir, fabriquer, installer."
        description="Atelier ZADAR réunit la rénovation intérieure, l’agencement et la fabrication bois. Les ouvrages sont réalisés dans son atelier d’Aulnay-sous-Bois et posés à Paris et en Île-de-France."
      />
      <section className="services-section section-pad" aria-label="Liste des services">
        <div className="service-list">
          {services.map((service, index) => (
            <article className="service-row" key={service.slug}>
              <span className="service-number">0{index + 1}</span>
              <h2><Link className="row-link" href={servicePath(service.slug)}>{service.name}</Link></h2>
              <p>{service.short}</p>
              <span className="service-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
      </section>
      <ContactBand />
    </>
  );
}
