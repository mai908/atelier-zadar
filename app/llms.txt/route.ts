import { business, pages, siteUrl } from "@/lib/business.mjs";
import { servicePath, services } from "@/lib/services.mjs";
import { getSiteProjects } from "@/lib/site-content";

// Complément facultatif : aucun moteur n'en fait un critère de classement. Produit depuis les données
// des pages, il ne peut pas les contredire.
export function GET() {
  const link = (path: string, label: string, note?: string) => `- [${label}](${siteUrl}${path})${note ? ` : ${note}` : ""}`;
  const text = [
    `# ${business.name}`,
    `> ${business.summary} Projets résidentiels et professionnels à Paris et en Île-de-France.`,
    `Adresse : ${business.street}, ${business.postalCode} ${business.city}\nTéléphone : ${business.displayPhone}\nE-mail : ${business.email}`,
    `## Services\n\n${services.map(({ slug, name, short }) => link(servicePath(slug), name, short)).join("\n")}`,
    `## Réalisations\n\n${getSiteProjects().map(({ slug, title, shortDescription }) => link(`/realisations/${slug}`, title, shortDescription)).join("\n")}`,
    `## Pages\n\n${pages.map(({ path, label }) => link(path, label)).join("\n")}`,
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
