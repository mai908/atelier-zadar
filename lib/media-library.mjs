// Médiathèque interne : chaque catégorie est déduite des fichiers réellement publiés.
// Aucune cuisine n'est documentée dans les médias fournis : la catégorie n'existe donc pas.
import {
  atelierFolder,
  atelierPhotos,
  portfolioProjects,
  projectFolder,
  standaloneFolder,
  standalonePhotos,
} from "./portfolio.mjs";

const fromProject = (slug, pattern = /./) => {
  const project = portfolioProjects.find((candidate) => candidate.slug === slug);
  return (project?.photos ?? [])
    .filter((photo) => pattern.test(photo.file))
    .map((photo) => `${projectFolder(slug)}/${photo.file}.webp`);
};
const fromAtelier = (group) =>
  atelierPhotos
    .filter((photo) => photo.group === group)
    .map((photo) => `${atelierFolder}/${photo.file}.webp`);
const inProgress = /chantier|en-cours-de-pose|banc-et-rangements|panneaux-bois/;
const attic = "interieur-sous-les-toits";

export const mediaLibrary = [
  {
    id: "projets-acheves",
    title: "Projets architecturaux achevés",
    paths: portfolioProjects.flatMap((project) =>
      fromProject(project.slug).filter(
        (path) => project.slug !== attic || !inProgress.test(path),
      ),
    ),
  },
  { id: "renovation-interieure", title: "Rénovation intérieure", paths: fromProject(attic) },
  {
    id: "salles-d-eau",
    title: "Salles d’eau",
    paths: [
      ...standalonePhotos.map((photo) => `${standaloneFolder}/${photo.file}.webp`),
      ...fromProject("arche-minerale-et-meuble-courbe", /vasque/),
    ],
  },
  {
    id: "espaces-de-vie",
    title: "Espaces de vie",
    paths: [
      ...fromProject("salon-et-bar-bois-et-pierre"),
      ...fromProject("chambres-et-tetes-de-lit-sur-mesure"),
      ...fromProject("bureau-et-bibliotheque-lumineuse"),
      ...fromProject("entree-pierre-et-bois"),
    ],
  },
  {
    id: "mobilier-et-menuiserie",
    title: "Mobilier et menuiserie sur mesure",
    paths: [
      ...fromProject("salon-et-bar-bois-et-pierre", /bar-|niche|portes|meuble/),
      ...fromProject("chambres-et-tetes-de-lit-sur-mesure", /tete-de-lit|rangements|chevet|niche|coiffeuse/),
      ...fromProject("bureau-et-bibliotheque-lumineuse", /etageres|ensemble/),
      ...fromProject("arche-minerale-et-meuble-courbe", /meuble/),
      ...fromProject(attic, /enfilade-achevee|console/),
    ],
  },
  { id: "atelier-et-machines", title: "Atelier et machines", paths: fromAtelier("machines") },
  { id: "fabrication", title: "Fabrication", paths: fromAtelier("fabrication") },
  {
    id: "pose-et-finitions",
    title: "Pose et finitions",
    paths: [...fromAtelier("finitions"), ...fromProject(attic, inProgress)],
  },
];
