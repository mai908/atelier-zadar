import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@remotion/bundler", "@remotion/renderer"],
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // Les films et les fichiers temporaires du studio n'ont pas à alourdir les fonctions
  // serveur (limite Vercel : 250 Mo décompressés). Les films restent servis en statique.
  outputFileTracingExcludes: {
    "/api/**": [
      "./films/**/*",
      "./sauvegardes/**/*",
      "./rapports/**/*",
      "./public/films/**/*",
      "./public/zadar-runtime/**/*",
      "./public/exports/**/*",
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Les copies techniques *.vercel.app ne doivent pas concurrencer le domaine officiel dans les moteurs.
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<copie>.+)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  // Anciennes pages projet, remplacées par le nouveau portfolio.
  async redirects() {
    // Adresses devinées par les visiteurs, les anciens liens et les navigateurs.
    const guesses = Object.entries({
      "/": ["accueil", "home", "index.html", "index.php"],
      "/services": ["nos-services", "prestations", "savoir-faire"],
      "/services/menuiserie-sur-mesure": ["menuiserie", "menuiserie-sur-mesure"],
      "/services/mobilier-sur-mesure": ["mobilier", "mobilier-sur-mesure"],
      "/services/renovation-interieure": ["renovation", "renovation-interieure"],
      "/services/agencement-interieur": ["agencement", "agencement-interieur"],
      "/questions-frequentes": ["faq"],
      "/zone-intervention": ["zones-intervention", "zone-d-intervention"],
      "/realisations": ["projets", "nos-realisations", "portfolio"],
      "/galerie": ["photos"],
      "/contact": ["a-propos", "devis", "demande-de-devis"],
      "/confidentialite": ["politique-de-confidentialite"],
      "/apple-icon.png": ["apple-touch-icon.png", "apple-touch-icon-precomposed.png"],
      "/manifest.webmanifest": ["site.webmanifest", "manifest.json"],
    }).flatMap(([destination, sources]) =>
      sources.map((source) => ({ source: `/${source}`, destination, permanent: false })),
    );
    const formerProjects = [
      "maison-stella-suzie",
      "la-pomme-de-kebab",
      "restaurant-aux-lignes-chaleureuses",
      "salle-deau-et-dressing",
      "cuisine-et-menuiseries-interieures",
    ].map((slug) => ({
      source: `/realisations/${slug}`,
      destination: "/realisations",
      permanent: true,
    }));
    // Ancien site (jusqu'en 2026) : adresses encore présentes dans les moteurs de recherche.
    const formerPages = Object.entries({
      "/les-clients": "/services/agencement-professionnel",
      "/notre-projets/:projet(cantine-corner.*)": "/services/agencement-professionnel",
      "/notre-projets": "/realisations",
      "/notre-projets/:projet*": "/realisations",
      "/about-1": "/atelier",
      "/%D8%AD%D9%88%D9%84": "/atelier",
    }).map(([source, destination]) => ({ source, destination, permanent: true }));
    return [...guesses, ...formerProjects, ...formerPages];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
