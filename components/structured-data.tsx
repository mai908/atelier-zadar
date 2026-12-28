import Link from "next/link";
import { jsonLd } from "@/lib/structured-data.mjs";

export function JsonLd({ nodes }: { nodes: object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(nodes) }} />;
}

/** Fil d'Ariane visible ; sa version structurée est fournie par `webPage`. */
export function Breadcrumbs({ crumbs }: { crumbs: [string, string][] }) {
  return (
    <nav className="breadcrumbs" aria-label="Fil d’Ariane">
      <ol>
        <li><Link href="/">Accueil</Link></li>
        {crumbs.map(([href, label], index) => (
          <li key={href}>
            {index === crumbs.length - 1 ? <span aria-current="page">{label}</span> : <Link href={href}>{label}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function FaqList({ title, questions }: { title: string; questions: string[][] }) {
  return (
    <section className="faq-section section-pad" id="questions" aria-labelledby="questions-titre">
      <div data-reveal>
        <span className="eyebrow">Vos questions</span>
        <h2 id="questions-titre">{title}</h2>
      </div>
      <div className="faq-list">
        {questions.map(([question, answer]) => (
          <article key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
