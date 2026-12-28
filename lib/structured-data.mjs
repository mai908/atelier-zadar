// Données structurées schema.org. Une seule entité « atelier », citée par identifiant sur toutes les pages.
import { business, company, contentUpdated, pages, profiles, siteUrl } from "./business.mjs";
import { films } from "./films.mjs";
import { mediaUrl } from "./media-path.mjs";
import { getService, servicePath, services } from "./services.mjs";

export const absolute = (path) => (path === "/" ? siteUrl : `${siteUrl}${path}`);
export const businessId = `${siteUrl}/#atelier`;
const websiteId = `${siteUrl}/#site`;
const provider = { "@id": businessId };
const areaServed = [
  { "@type": "City", name: "Paris" },
  { "@type": "AdministrativeArea", name: "Île-de-France" },
];
const serviceId = (slug) => `${absolute(servicePath(slug))}#service`;
// Nom et adresse compris : les moteurs lisent chaque page seule et ne suivent pas un identifiant défini ailleurs.
const serviceReference = (slug) => ({
  "@type": "Service",
  "@id": serviceId(slug),
  name: getService(slug).name,
  url: absolute(servicePath(slug)),
});

/** Présent sur toutes les pages publiques. */
export const siteGraph = () => [
  {
    "@type": "GeneralContractor",
    "@id": businessId,
    name: business.name,
    legalName: company.legalName,
    foundingDate: company.created,
    identifier: { "@type": "PropertyValue", propertyID: "SIREN", value: company.siren },
    sameAs: [company.register, ...profiles],
    url: siteUrl,
    description: business.summary,
    slogan: business.slogan,
    logo: `${siteUrl}/icon.png`,
    image: `${siteUrl}/media/partage.jpg`,
    telephone: business.telephone,
    email: business.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.street,
      postalCode: business.postalCode,
      addressLocality: business.city,
      addressRegion: business.region,
      addressCountry: "FR",
    },
    geo: { "@type": "GeoCoordinates", latitude: business.latitude, longitude: business.longitude },
    areaServed,
    knowsAbout: services.map(({ name }) => name),
    makesOffer: services.map(({ slug }) => ({ "@type": "Offer", itemOffered: serviceReference(slug) })),
  },
  { "@type": "WebSite", "@id": websiteId, name: business.name, url: siteUrl, inLanguage: "fr-FR", publisher: provider },
];

export const breadcrumb = (path, crumbs) => ({
  "@type": "BreadcrumbList",
  "@id": `${absolute(path)}#fil`,
  itemListElement: [["/", "Accueil"], ...crumbs].map(([target, name], index) => ({
    "@type": "ListItem", position: index + 1, name, item: absolute(target),
  })),
});

/**
 * @param {{ path: string, name: string, description: string, type?: string, crumbs?: [string, string][], about?: object, mainEntity?: object }} page
 */
export function webPage({ path, name, description, type = "WebPage", crumbs, about = provider, mainEntity }) {
  return [
    {
      "@type": type,
      "@id": `${absolute(path)}#page`,
      url: absolute(path),
      name,
      description,
      inLanguage: "fr-FR",
      isPartOf: { "@id": websiteId },
      about,
      dateModified: pages.find((page) => page.path === path)?.updated ?? contentUpdated,
      ...(crumbs && { breadcrumb: { "@id": `${absolute(path)}#fil` } }),
      ...(mainEntity && { mainEntity }),
    },
    ...(crumbs ? [breadcrumb(path, crumbs)] : []),
  ];
}

/** @param {(typeof services)[number]} service @param {string} [image] */
export const serviceNode = (service, image) => ({
  "@type": "Service",
  "@id": serviceId(service.slug),
  name: service.name,
  serviceType: service.name,
  description: service.answer,
  url: absolute(servicePath(service.slug)),
  provider,
  areaServed,
  ...(image && { image: absolute(image) }),
});

export const faqNode = (path, questions) => ({
  "@type": "FAQPage",
  "@id": `${absolute(path)}#questions`,
  inLanguage: "fr-FR",
  mainEntity: questions.map(([name, text]) => ({
    "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text },
  })),
});

export const imageNode = (image) => ({
  "@type": "ImageObject",
  contentUrl: absolute(mediaUrl(image.path)),
  caption: image.alt,
  width: image.width,
  height: image.height,
  creditText: business.name,
  creator: provider,
});

// Mise en ligne réelle des vidéos sur le site.
const videoDate = "2026-12-27T12:00:00+01:00";

export const projectNodes = (project, seo) => [
  {
    "@type": "CreativeWork",
    "@id": `${absolute(`/realisations/${project.slug}`)}#projet`,
    name: project.title,
    description: project.description,
    genre: project.eyebrow,
    url: absolute(`/realisations/${project.slug}`),
    creator: provider,
    keywords: seo.works,
    material: seo.materials,
    about: seo.services.map(serviceReference),
    image: project.images.map(imageNode),
  },
  ...(project.video
    ? [{
        "@type": "VideoObject",
        name: project.video.title,
        description: "Visite filmée du chantier, des rangements à l’entrée.",
        thumbnailUrl: absolute(mediaUrl(project.video.poster.path)),
        contentUrl: absolute(mediaUrl(project.video.path)),
        uploadDate: videoDate,
        inLanguage: "fr-FR",
        publisher: provider,
      }]
    : []),
];

export const filmNodes = () =>
  films.map((film) => ({
    "@type": "VideoObject",
    "@id": `${siteUrl}/galerie#${film.id}`,
    name: `${film.title} — ${business.name}`,
    description: film.description,
    thumbnailUrl: absolute(film.poster),
    contentUrl: absolute(film.src),
    uploadDate: videoDate,
    duration: `PT${film.seconds}S`,
    inLanguage: "fr-FR",
    transcript: film.transcript,
    publisher: provider,
  }));

export const itemList = (entries) => ({
  "@type": "ItemList",
  itemListElement: entries.map(([path, name], index) => ({ "@type": "ListItem", position: index + 1, url: absolute(path), name })),
});

export const jsonLd = (nodes) =>
  JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
