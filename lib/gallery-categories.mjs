export const galleryCategoryDefinitions = [
  {
    id: "menuiserie",
    title: "Menuiserie sur mesure",
    description: "Bois façonné, portes, placards et ouvrages ajustés à l’espace.",
    matches: (labels) =>
      ["wood_processed", "cabinet", "door"].some((name) => (labels[name] ?? 0) >= 0.55),
  },
  {
    id: "agencement",
    title: "Agencement intérieur",
    description: "Vues d’espaces, de boutiques et de lieux de restauration aménagés.",
    matches: (labels) =>
      ["interior_room", "interior_shop", "restaurant", "kitchen", "bathroom"].some(
        (name) => (labels[name] ?? 0) >= 0.45,
      ),
  },
  {
    id: "mobilier",
    title: "Mobilier sur mesure",
    description: "Meubles, tables et rangements repérés dans les photographies.",
    matches: (labels) =>
      ["furniture", "table", "closet", "chair", "bed", "cabinet"].some(
        (name) => (labels[name] ?? 0) >= 0.5,
      ),
  },
  {
    id: "renovation",
    title: "Rénovation intérieure",
    description: "Pièces d’eau et intérieurs identifiés parmi les visuels existants.",
    matches: (labels) =>
      ["bathroom", "kitchen", "washbasin", "shower"].some(
        (name) => (labels[name] ?? 0) >= 0.4,
      ) ||
      ((labels.bedroom ?? 0) >= 0.55 && (labels.interior_room ?? 0) >= 0.55),
  },
  {
    id: "atelier",
    title: "Atelier et fabrication",
    description: "Préparation et assemblage lorsque les indices visuels sont explicites.",
    matches: (labels, asset, workshopIds) =>
      workshopIds.has(asset.id) ||
      (((labels.machine ?? 0) >= 0.55 || (labels.tool ?? 0) >= 0.52) &&
        (labels.wood_processed ?? 0) >= 0.55 &&
        !["bathroom", "kitchen", "washbasin", "shower"].some(
          (name) => (labels[name] ?? 0) >= 0.45,
        )),
  },
  {
    id: "details",
    title: "Détails et finitions",
    description: "Matières, façades, textures et détails d’exécution.",
    matches: (labels) =>
      (((labels.material ?? 0) >= 0.45 ||
        (labels.decoration ?? 0) >= 0.4 ||
        (labels.raw_glass ?? 0) >= 0.45) &&
        (labels.wood_processed ?? 0) >= 0.42) ||
      (labels.decoration ?? 0) >= 0.5,
  },
];

const verifiedAtelierIds = new Set([
  "PHOTO-2025-03-05-22-43-40 5.jpg",
  "PHOTO-2025-03-05-22-43-41 2.jpg",
  "PHOTO-2025-03-05-22-43-41 3.jpg",
  "PHOTO-2025-03-05-22-43-41 4.jpg",
]);

export function createGalleryCategories(manifest, analysis) {
  if (!Array.isArray(manifest?.assets) || !Array.isArray(analysis?.assets)) {
    throw new Error("Les classifications visuelles enregistrées sont indisponibles.");
  }

  const analysisById = new Map(analysis.assets.map((item) => [item.id, item]));
  const assetsById = new Map(manifest.assets.map((asset) => [asset.id, asset]));
  const verifiedAtelierIdsPresent = new Set(
    [...verifiedAtelierIds].filter((id) => assetsById.has(id)),
  );

  return galleryCategoryDefinitions.map((category) => {
    const items = manifest.assets
      .filter(
        (asset) =>
          asset.kind === "image" &&
          asset.renderable &&
          Number.isInteger(asset.width) &&
          Number.isInteger(asset.height) &&
          asset.width > 0 &&
          asset.height > 0 &&
          !asset.duplicateOf &&
          analysisById.has(asset.id),
      )
      .filter((asset) => {
        const labels = Object.fromEntries(
          (analysisById.get(asset.id).labels ?? []).map(({ name, confidence }) => [
            name,
            confidence,
          ]),
        );
        return category.matches(labels, asset, verifiedAtelierIdsPresent);
      })
      .toSorted(
        (left, right) =>
          Number(right.representative) - Number(left.representative) ||
          right.qualityScore - left.qualityScore ||
          right.width * right.height - left.width * left.height ||
          left.name.localeCompare(right.name, "fr", { numeric: true }),
      );

    return { ...category, items };
  });
}
