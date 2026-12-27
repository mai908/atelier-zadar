import {
  atelierFolder,
  atelierGroups,
  atelierHeroFile,
  atelierPhotos,
  portfolioProjects,
  projectFolder,
  standaloneFolder,
  standalonePhotos,
} from "./portfolio.mjs";

function warn(message) {
  console.warn(`[portfolio] ${message}`);
}

function isUsableImage(asset) {
  return Boolean(
    asset &&
      asset.kind === "image" &&
      asset.renderable &&
      Number.isInteger(asset.width) &&
      Number.isInteger(asset.height) &&
      asset.width > 0 &&
      asset.height > 0,
  );
}

function indexAssets(manifest) {
  if (!Array.isArray(manifest?.assets)) {
    warn("Le manifeste média est absent ou invalide ; aucun visuel ne sera affiché.");
    return new Map();
  }
  return new Map(manifest.assets.map((asset) => [asset.id, asset]));
}

// Une photographie manquante est signalée puis ignorée : elle ne bloque jamais le site.
function resolvePhotos(assetsById, folder, photos) {
  return photos.flatMap((photo) => {
    const id = `${folder}/${photo.file}.webp`;
    const asset = assetsById.get(id);
    if (!isUsableImage(asset)) {
      warn(`Photographie ignorée (absente ou illisible) : ${id}`);
      return [];
    }
    return [{ ...asset, file: photo.file, alt: photo.alt, group: photo.group }];
  });
}

export function getSiteProjects(manifest, definitions = portfolioProjects) {
  const assetsById = indexAssets(manifest);

  return definitions.flatMap(({ photos, comparison, video, ...definition }) => {
    const folder = projectFolder(definition.slug);
    const images = resolvePhotos(assetsById, folder, photos);
    if (images.length === 0) {
      warn(`Projet masqué, aucune photographie disponible : ${definition.slug}`);
      return [];
    }

    const cover = images[0];
    const byFile = (file) => images.find((image) => image.file === file);
    const before = comparison && byFile(comparison.before);
    const after = comparison && byFile(comparison.after);
    const videoAsset = video && assetsById.get(`${folder}/${video.file}.mp4`);
    if (video && !videoAsset) warn(`Vidéo ignorée (absente) : ${definition.slug}`);

    return [
      {
        ...definition,
        images,
        cover,
        comparison: before && after ? { ...comparison, before, after } : undefined,
        video: videoAsset
          ? { path: videoAsset.path, title: video.title, poster: byFile(video.poster) ?? cover }
          : undefined,
      },
    ];
  });
}

export function getStandalonePhotos(manifest) {
  return resolvePhotos(indexAssets(manifest), standaloneFolder, standalonePhotos);
}

export function getAtelierMedia(manifest) {
  const all = resolvePhotos(indexAssets(manifest), atelierFolder, atelierPhotos);
  return {
    hero: all.find((photo) => photo.file === atelierHeroFile) ?? all[0],
    photos: all.filter((photo) => photo.file !== atelierHeroFile),
    groups: atelierGroups
      .map((group) => ({ ...group, images: all.filter((photo) => photo.group === group.id) }))
      .filter((group) => group.images.length > 0),
  };
}
