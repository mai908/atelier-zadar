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
  // Anciennes pages projet, remplacées par le nouveau portfolio.
  async redirects() {
    return [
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
