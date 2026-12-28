import { PageIntro } from "@/components/site-frame";
import { JsonLd } from "@/components/structured-data";
import { pageMetadata } from "@/lib/page-metadata";
import { webPage } from "@/lib/structured-data.mjs";

const path = "/mentions-legales";
const title = "Mentions légales";
const description =
  "Informations légales du site Atelier ZADAR.";
const crumbs: [string, string][] = [[path, "Mentions légales"]];

export const metadata = pageMetadata({ path, title, description });

export default function MentionsLegalesPage() {
  return (
    <>
      <JsonLd nodes={webPage({ path, name: title, description, crumbs })} />
      <PageIntro
        eyebrow="Informations du site"
        title="Mentions légales."
        description="Éditeur, hébergement, propriété intellectuelle et crédits du site atelierzadar.fr."
      />
      <article className="legal-content section-pad">
        <section>
          <h2>Éditeur du site</h2>
          <p><strong>Nom commercial publié :</strong> Atelier ZADAR</p>
          <p><strong>Activités présentées :</strong> Menuiserie, rénovation, construction</p>
          <p><strong>Adresse publiée :</strong> 24 rue Germain Planque, 93600 Aulnay-sous-Bois, France</p>
          <p><strong>Téléphone :</strong> <a href="tel:+33611896762">+33 6 11 89 67 62</a></p>
          <p><strong>E-mail :</strong> <a href="mailto:contact@atelierzadar.fr">contact@atelierzadar.fr</a></p>
        </section>
        <section className="legal-review-note">
          <h2>Mentions en cours de mise à jour</h2>
          <p>
            La dénomination sociale, la forme juridique, le numéro SIREN et le
            nom du directeur de la publication seront ajoutés ici dès leur
            confirmation par l’éditeur. Ils peuvent être demandés à
            contact@atelierzadar.fr.
          </p>
        </section>
        <section>
          <h2>Hébergement</h2>
          <p>
            Vercel Inc., États-Unis (
            <a href="https://vercel.com/">vercel.com</a>)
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
        <section>
          <h2>Crédits audio des films</h2>
          <p>
            Voix off de synthèse : Kokoro-82M (Apache 2.0), d’après le corpus
            SIWIS, Université d’Édimbourg (
            <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>).
            Piano : Salamander Grand Piano, Alexander Holm (
            <a href="https://creativecommons.org/licenses/by/3.0/deed.fr">CC BY 3.0</a>).
            Cordes, harpe et percussions : VSCO 2 Community Edition (CC0).
            Sons de menuiserie :{" "}
            <a href="https://commons.wikimedia.org/wiki/Category:Work_With_Sounds">Work With Sounds</a>{" "}
            (CC BY 4.0), extraits montés et mixés.
          </p>
        </section>
      </article>
    </>
  );
}
