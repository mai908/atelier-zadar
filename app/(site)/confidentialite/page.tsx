import Link from "next/link";
import { PageIntro } from "@/components/site-frame";
import { JsonLd } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { webPage } from "@/lib/structured-data.mjs";

const path = "/confidentialite";
const title = "Politique de confidentialité";
const description =
  "Informations sur les données personnelles et le formulaire de contact Atelier ZADAR.";
const crumbs: [string, string][] = [[path, "Confidentialité"]];

export const metadata = pageMetadata({ path, title, description });

export default function ConfidentialitePage() {
  return (
    <>
      <JsonLd nodes={webPage({ path, name: title, description, crumbs })} />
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
            Votre demande est envoyée par connexion chiffrée à la messagerie de
            l’Atelier ZADAR. Elle peut aussi être inscrite dans notre registre
            privé de suivi des demandes, hébergé par Google. Elle n’est ni
            vendue, ni utilisée pour de la publicité.
          </p>
        </section>
        <section>
          <h2>Vos droits</h2>
          <p>
            Pour toute demande concernant vos données, écrivez à{" "}
            <a href="mailto:contact@atelierzadar.fr">contact@atelierzadar.fr</a>.
            L’identité juridique du responsable de traitement reste à compléter
            dans les <Link href="/mentions-legales">mentions légales</Link>.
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
