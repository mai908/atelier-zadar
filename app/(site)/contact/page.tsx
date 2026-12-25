import type { Metadata } from "next";
import ContactForm from "@/components/contact-form";
import MapDisclosure from "@/components/map-disclosure";
import { PageIntro } from "@/components/site-frame";

export const metadata: Metadata = {
  title: "À propos & contact — Demander un devis",
  description:
    "Présentez votre projet de menuiserie, d’agencement, de rénovation ou de construction à l’Atelier ZADAR. Contact par téléphone, e-mail ou formulaire.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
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
            <address>24 rue Germain Planque<br />Aulnay-sous-Bois, France</address>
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
          {!process.env.ZADAR_CONTACT_WEBHOOK_URL && (
            <p className="form-config-note">
              L’envoi en ligne n’est pas encore configuré sur cette préversion.
              Votre demande ne sera pas enregistrée ; contactez-nous directement
              par téléphone ou par e-mail.
            </p>
          )}
        </div>
        <ContactForm />
      </section>
    </>
  );
}
