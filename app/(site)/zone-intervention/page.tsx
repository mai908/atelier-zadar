import Link from "next/link";
import MapDisclosure from "@/components/map-disclosure";
import { ContactBand, PageIntro } from "@/components/site-frame";
import { Breadcrumbs, JsonLd } from "@/components/structured-data";
import { business, departments } from "@/lib/business.mjs";
import { pageMetadata } from "@/lib/page-metadata";
import { servicePath, services } from "@/lib/services.mjs";
import { businessId, webPage } from "@/lib/structured-data.mjs";

const path = "/zone-intervention";
const title = "Menuisier agenceur à Paris et en Île-de-France";
const description =
  "Atelier ZADAR fabrique à Aulnay-sous-Bois (93) et intervient à Paris et en Île-de-France : menuiserie, agencement, mobilier sur mesure et rénovation.";
const crumbs: [string, string][] = [[path, "Zone d’intervention"]];

export const metadata = pageMetadata({ path, title, description });

export default function ServiceAreaPage() {
  return (
    <>
      <JsonLd nodes={webPage({ path, name: title, description, crumbs, mainEntity: { "@id": businessId } })} />
      <Breadcrumbs crumbs={crumbs} />
      <PageIntro
        eyebrow="Zone d’intervention"
        title="Paris et Île-de-France."
        description="Notre atelier de menuiserie est installé à Aulnay-sous-Bois, en Seine-Saint-Denis. Les ouvrages y sont fabriqués, puis posés à Paris et dans la région Île-de-France."
      />
      <section className="service-detail section-pad">
        <div className="service-copy">
          <section>
            <h2>L’atelier</h2>
            <address>
              {business.name}<br />
              {business.street}<br />
              {business.postalCode} {business.city}
            </address>
            <p>
              <a href={`tel:${business.telephone}`}>{business.displayPhone}</a><br />
              <a href={`mailto:${business.email}`}>{business.email}</a>
            </p>
            <MapDisclosure />
          </section>
        </div>
        <div className="service-copy">
          <section>
            <h2>Départements d’Île-de-France</h2>
            <ul>{departments.map(([code, name]) => <li key={code}>{name} ({code})</li>)}</ul>
            <p>
              Chaque demande est étudiée selon la localisation et la nature du
              projet. Pour un lieu situé hors de la région, décrivez-nous
              simplement le projet avant toute chose.
            </p>
          </section>
          <section>
            <h2>Pourquoi la localisation compte</h2>
            <p>
              Elle conditionne la prise de cotes, le transport des ouvrages et la
              pose. L’étage, la largeur de l’escalier ou de l’ascenseur et les
              possibilités de stationnement déterminent aussi la taille des
              éléments assemblés à l’atelier : un grand meuble peut être fabriqué
              en plusieurs parties, puis réuni sur place.
            </p>
          </section>
          <section>
            <h2>Ce que nous y réalisons</h2>
            <ul>
              {services.map(({ slug, name }) => <li key={slug}><Link href={servicePath(slug)}>{name}</Link></li>)}
            </ul>
          </section>
        </div>
      </section>
      <ContactBand title="Où se situe votre projet ?" body="Indiquez la ville ou le code postal dans votre demande : c’est la première information utile." />
    </>
  );
}
