import Link from "next/link";
import { ContactBand, PageIntro } from "@/components/site-frame";
import { Breadcrumbs, FaqList, JsonLd } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { generalFaq, servicePath, services } from "@/lib/services.mjs";
import { faqNode, webPage } from "@/lib/structured-data.mjs";

const path = "/questions-frequentes";
const title = "Questions sur le sur-mesure et la rénovation";
const description =
  "Prix, délais, zone d’intervention, fabrication, devis : les réponses d’Atelier ZADAR aux questions sur la menuiserie sur mesure et la rénovation.";
const crumbs: [string, string][] = [[path, "Questions fréquentes"]];

export const metadata = pageMetadata({ path, title, description });

export default function FaqPage() {
  return (
    <>
      <JsonLd nodes={[...webPage({ path, name: title, description, crumbs }), faqNode(path, generalFaq)]} />
      <Breadcrumbs crumbs={crumbs} />
      <PageIntro
        eyebrow="Questions fréquentes"
        title="Avant de commencer."
        description="Des réponses directes sur l’atelier, la zone d’intervention, le prix, les délais et la demande de devis."
      />
      <FaqList title="L’essentiel sur Atelier ZADAR" questions={generalFaq} />
      <nav className="related-services section-pad" aria-label="Questions par service">
        <span className="eyebrow">Questions par service</span>
        <ul>
          {services.map(({ slug, name }) => <li key={slug}><Link href={`${servicePath(slug)}#questions`}>{name}</Link></li>)}
        </ul>
      </nav>
      <ContactBand />
    </>
  );
}
