import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page introuvable" };

export default function NotFound() {
  return (
    <section className="page-intro">
      <span className="eyebrow">Erreur 404</span>
      <h1>Cette page n’existe pas.</h1>
      <p>Le lien a peut-être changé. Retrouvez nos projets dans la page Nos réalisations.</p>
      <Link className="button" href="/realisations" style={{ marginTop: 32 }}>
        Voir nos réalisations <span aria-hidden="true">↗</span>
      </Link>
    </section>
  );
}
