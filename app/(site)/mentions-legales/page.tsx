import type { Metadata } from "next";
import { PageIntro } from "@/components/site-frame";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Informations légales du site Atelier ZADAR.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Informations du site"
        title="Mentions légales."
        description="Les informations ci-dessous reprennent les coordonnées publiques de l’Atelier ZADAR. Les mentions manquantes sont signalées et restent à confirmer avant publication."
      />
      <article className="legal-content section-pad">
        <section>
          <h2>Éditeur du site</h2>
          <p><strong>Nom commercial publié :</strong> Atelier ZADAR</p>
          <p><strong>Activités présentées :</strong> Menuiserie, rénovation, construction</p>
          <p><strong>Adresse publiée :</strong> 24 rue Germain Planque, Aulnay-sous-Bois, France</p>
          <p><strong>Téléphone :</strong> <a href="tel:+33611896762">+33 6 11 89 67 62</a></p>
          <p><strong>E-mail :</strong> <a href="mailto:contact@atelierzadar.fr">contact@atelierzadar.fr</a></p>
        </section>
        <section className="legal-review-note">
          <h2>Informations à compléter avant mise en ligne</h2>
          <p>
            La source officielle consultée ne permet pas de vérifier la
            dénomination sociale, la forme juridique, le numéro SIREN/SIRET,
            l’identité du directeur de la publication ni le prestataire
            d’hébergement. Ces mentions doivent être confirmées par l’éditeur.
          </p>
          <p>
            Une seconde adresse de bureau est indiquée sur le site de référence,
            mais le code postal publié est incomplet ; elle n’est donc pas
            reprise ici.
          </p>
        </section>
        <section>
          <h2>Propriété intellectuelle</h2>
          <p>
            Les photographies, vidéos, textes et éléments graphiques présentés
            sont ceux de l’Atelier ZADAR ou sont utilisés dans le cadre des
            médias fournis. Toute réutilisation doit faire l’objet d’une
            autorisation préalable de leurs ayants droit.
          </p>
        </section>
      </article>
    </>
  );
}
