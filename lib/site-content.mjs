export const siteProjectDefinitions = [
  {
    slug: "maison-stella-suzie",
    sourceProjectId: "session-2025-03-05",
    title: "Maison Stella & Suzie",
    eyebrow: "Agencement de boutique",
    description:
      "Présentoirs, niches, comptoirs et rangements composent un parcours lisible autour des collections. La série photographique suit la boutique et les éléments d’agencement, de leur préparation à leur mise en place.",
    shortDescription:
      "Un agencement de boutique où présentoirs et rangements accompagnent les collections.",
    coverId: "PHOTO-2025-03-05-22-41-52.jpg",
    categories: ["Menuiserie", "Agencement intérieur", "Mobilier sur mesure", "Détails & finitions"],
    externalVideo: {
      src: "https://cdn-media.f-static.net/uploads/10090137/normal_67cba60c60930.mp4",
      title: "Maison Stella & Suzie — vidéo publiée sur le site officiel",
    },
  },
  {
    slug: "la-pomme-de-kebab",
    sourceProjectId: "session-2025-07-27",
    title: "La Pomme de Kebab",
    eyebrow: "Agencement de restaurant",
    description:
      "Les assises, les banquettes et le comptoir organisent l’accueil et le service. Les vues réunies montrent l’espace achevé, ses contrastes de matières et plusieurs détails de l’aménagement.",
    shortDescription:
      "Un espace de restauration rythmé par des assises sur mesure et un comptoir affirmé.",
    coverId: "PHOTO-2025-07-27-01-05-03.jpg",
    categories: ["Menuiserie", "Agencement intérieur", "Mobilier sur mesure", "Détails & finitions"],
    externalVideo: {
      src: "https://cdn-media.f-static.net/uploads/10090137/normal_6888fd6729812.mp4",
      title: "La Pomme de Kebab — vidéo publiée sur le site officiel",
    },
  },
  {
    slug: "restaurant-aux-lignes-chaleureuses",
    sourceProjectId: "session-2025-10-05",
    title: "Un restaurant aux lignes chaleureuses",
    eyebrow: "Agencement professionnel",
    description:
      "Un agencement de restauration construit autour de lignes verticales, de tonalités profondes et d’un éclairage intégré. La série documente les volumes, le mobilier et les détails visibles de la salle.",
    shortDescription:
      "Lignes verticales, matières profondes et éclairage dessinent une salle de caractère.",
    coverId: "PHOTO-2025-10-05-21-42-02.jpg",
    categories: ["Menuiserie", "Agencement intérieur", "Mobilier sur mesure", "Détails & finitions"],
  },
  {
    slug: "salle-deau-et-dressing",
    sourceProjectId: "session-2025-12-09",
    title: "Salle d’eau & dressing",
    eyebrow: "Agencement résidentiel",
    description:
      "Meuble vasque, rangements intégrés et dressing composent un ensemble cohérent, pensé au plus près des usages. Les photographies mettent en valeur les volumes, les façades et les finitions.",
    shortDescription:
      "Meuble vasque, rangements et dressing réunis dans un agencement sobre.",
    coverId: "PHOTO-2025-12-09-18-26-49.jpg",
    categories: ["Menuiserie", "Agencement intérieur", "Mobilier sur mesure", "Détails & finitions"],
  },
  {
    slug: "cuisine-et-menuiseries-interieures",
    sourceProjectId: "session-2026-05-07",
    title: "Cuisine & menuiseries intérieures",
    eyebrow: "Agencement résidentiel",
    description:
      "Façades claires, rangements toute hauteur et panneaux décoratifs structurent plusieurs vues d’un même intérieur. Le parti pris joue sur la sobriété des lignes et le contraste des matières.",
    shortDescription:
      "Une cuisine et des menuiseries intérieures aux lignes nettes et contrastées.",
    coverId: "PHOTO-2026-05-07-17-55-06 6.jpg",
    categories: ["Menuiserie", "Agencement intérieur", "Mobilier sur mesure", "Détails & finitions"],
  },
];

export const atelierPhotoIds = [
  "PHOTO-2025-03-05-22-43-40 5.jpg",
  "PHOTO-2025-03-05-22-43-41 2.jpg",
  "PHOTO-2025-03-05-22-43-41 3.jpg",
  "PHOTO-2025-03-05-22-43-41 4.jpg",
];

function chronological(left, right) {
  return (
    (left.captureDate ?? "").localeCompare(right.captureDate ?? "") ||
    left.name.localeCompare(right.name, "fr", { numeric: true })
  );
}

export function getSiteProjects(manifest) {
  if (!manifest || !Array.isArray(manifest.assets) || !Array.isArray(manifest.projects)) {
    throw new Error("Le manifeste média ZADAR est absent ou invalide.");
  }

  return siteProjectDefinitions.map((definition) => {
    const sourceProject = manifest.projects.find(
      (project) => project.id === definition.sourceProjectId,
    );
    if (!sourceProject) {
      throw new Error(`Groupe média manquant pour « ${definition.title} ».`);
    }

    const assetsById = new Map(manifest.assets.map((asset) => [asset.id, asset]));
    const images = sourceProject.assetIds
      .map((id) => assetsById.get(id))
      .filter(
        (asset) =>
          asset &&
          asset.kind === "image" &&
          asset.renderable &&
          Number.isInteger(asset.width) &&
          Number.isInteger(asset.height) &&
          asset.width > 0 &&
          asset.height > 0 &&
          !asset.duplicateOf,
      )
      .toSorted(chronological);
    const cover = images.find((asset) => asset.id === definition.coverId);

    if (!cover) {
      throw new Error(`La photographie de couverture de « ${definition.title} » est indisponible.`);
    }

    return {
      ...definition,
      images,
      cover,
      sourceImageCount: images.length,
    };
  });
}

export function getAtelierPhotos(manifest) {
  const assetsById = new Map(manifest.assets.map((asset) => [asset.id, asset]));
  const photos = atelierPhotoIds
    .map((id) => assetsById.get(id))
    .filter(
      (asset) =>
        asset &&
        asset.kind === "image" &&
        asset.renderable &&
        Number.isInteger(asset.width) &&
        Number.isInteger(asset.height) &&
        asset.width > 0 &&
        asset.height > 0,
    )
    .toSorted(chronological);

  if (photos.length !== atelierPhotoIds.length) {
    throw new Error("Une photographie de l’atelier sélectionnée est indisponible.");
  }

  return photos;
}
