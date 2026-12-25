import type { Metadata } from "next";
import { PageIntro } from "@/components/site-frame";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Informations sur les données personnelles et le formulaire de contact Atelier ZADAR.",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <>
      <PageIntro
        eyebrow="Données personnelles"
        title="Politique de confidentialité."
        description="Une information claire sur les données demandées pour répondre à un projet."
      />
      <article className="legal-content section-pad">
        <section>
          <h2>Formulaire de contact</h2>
          <p>
            Les informations demandées — nom, téléphone, e-mail, localisation,
            nature des travaux et description — servent uniquement à prendre
            connaissance de votre demande et à vous répondre. Le budget est
            facultatif.
          </p>
          <p>
            La préversion locale n’enregistre pas et ne transmet pas les
            formulaires : aucun canal de réception n’est configuré. Avant
            l’activation du formulaire, l’éditeur doit confirmer le responsable
            de traitement, le prestataire destinataire, la base juridique et la
            durée de conservation applicable.
          </p>
        </section>
        <section>
          <h2>Vos droits</h2>
          <p>
            Pour toute demande concernant vos données, écrivez à{" "}
            <a href="mailto:contact@atelierzadar.fr">contact@atelierzadar.fr</a>.
            L’identité juridique du responsable de traitement reste à compléter
            dans les mentions légales avant la mise en ligne.
          </p>
        </section>
        <section>
          <h2>Services externes</h2>
          <p>
            La carte et les vidéos déjà publiées sur le site officiel ne se
            chargent qu’à la demande. Leur lecture ou affichage peut transmettre
            des données techniques au fournisseur concerné.
          </p>
        </section>
      </article>
    </>
  );
}
