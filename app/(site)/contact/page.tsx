import Link from "next/link";
import ContactForm from "@/components/contact-form";
import MapDisclosure from "@/components/map-disclosure";
import { PageIntro } from "@/components/site-frame";
import { JsonLd } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { webPage } from "@/lib/structured-data.mjs";

const path = "/contact";
const title = "Demander un devis de menuiserie ou rénovation";
const description =
  "Présentez votre projet de menuiserie, d’agencement, de rénovation ou de construction à l’Atelier ZADAR. Contact par téléphone, e-mail ou formulaire.";
const crumbs: [string, string][] = [[path, "Contact"]];

export const metadata = pageMetadata({ path, title, description });

export default function ContactPage() {
  return (
    <>
      <JsonLd nodes={webPage({ path, name: title, description, crumbs, type: "ContactPage" })} />
      <PageIntro
        eyebrow="À propos & contact"
        title="Construisons ensemble votre prochain projet."
        description="Menuiserie, rénovation et construction : Atelier ZADAR accompagne les projets résidentiels et professionnels, de l’idée à l’aménagement."
      />
      <section className="contact-overview section-pad">
        <div className="contact-overview-copy" data-reveal>
          <span className="eyebrow">Atelier ZADAR</span>
          <h2>Des compétences réunies<br /><em>autour de votre lieu.</em></h2>
          <p>
            La menuiserie et l’agencement sur mesure s’inscrivent dans une
            approche plus large des espaces : rénovation intérieure,
            construction et aménagement résidentiel ou professionnel.
          </p>
          <p>
            Vous avez un projet à Paris ou en Île-de-France ? Indiquez-nous sa
            localisation afin que nous puissions étudier votre demande.
          </p>
          <p>
            Pour préparer votre demande, consultez{" "}
            <Link href="/services">nos services</Link>,{" "}
            <Link href="/zone-intervention">notre zone d’intervention</Link> et{" "}
            <Link href="/questions-frequentes">les questions fréquentes</Link>.
          </p>
        </div>
        <div className="contact-details" data-reveal>
          <div className="contact-detail">
            <span className="eyebrow">Téléphone</span>
            <a href="tel:+33611896762">+33 6 11 89 67 62 <span aria-hidden="true">↗</span></a>
          </div>
          <div className="contact-detail">
            <span className="eyebrow">E-mail</span>
            <a href="mailto:contact@atelierzadar.fr">contact@atelierzadar.fr <span aria-hidden="true">↗</span></a>
          </div>
          <div className="contact-detail">
            <span className="eyebrow">Adresse publiée</span>
            <address>24 rue Germain Planque<br />93600 Aulnay-sous-Bois, France</address>
            <MapDisclosure />
          </div>
        </div>
      </section>

      <section className="contact-form-section section-pad" id="demande-de-devis">
        <div className="contact-form-heading" data-reveal>
          <span className="eyebrow">Demande de devis</span>
          <h2>Quelques mots<br />sur <em>votre projet.</em></h2>
          <p>
            Laissez-nous les premières informations utiles. Un budget indicatif
            est facultatif.
          </p>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
