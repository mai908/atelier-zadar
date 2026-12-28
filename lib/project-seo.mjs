// Référencement des réalisations. Uniquement ce que montrent les photographies et les textes du portfolio :
// lieu, client, dimensions et essences ne sont pas publiés, car ils ne sont pas confirmés.
/** @type {Record<string, { title: string, description: string, space: string, works: string, materials: string, services: string[] }>} */
export const projectSeo = {
  "salon-et-bar-bois-et-pierre": {
    title: "Bar et meuble TV sur mesure, bois et pierre",
    description: "Réalisation en images : bar sur mesure avec îlot arrondi et vitrines éclairées, mur multimédia suspendu et portes coulissantes en bois.",
    space: "Salon et bar d’un logement",
    works: "Bar, mur multimédia, portes coulissantes, bibliothèque d’angle",
    materials: "Bois, habillage effet pierre, verre, éclairage intégré",
    services: ["meuble-tv-et-bar-sur-mesure", "agencement-interieur"],
  },
  "chambres-et-tetes-de-lit-sur-mesure": {
    title: "Têtes de lit et placards sur mesure : 4 chambres",
    description: "Quatre chambres agencées sur mesure : têtes de lit en bois et textile, placards toute hauteur, niches éclairées et chevets intégrés.",
    space: "Quatre chambres",
    works: "Têtes de lit, placards toute hauteur, chevets, coiffeuse",
    materials: "Bois, textile, laiton, éclairage intégré",
    services: ["tete-de-lit-et-chambre-sur-mesure", "bibliotheques-et-rangements"],
  },
  "interieur-sous-les-toits": {
    title: "Agencement sous les toits : entrée et enfilade",
    description: "Agencement sur mesure d’un intérieur mansardé : bloc d’entrée avec banc, enfilade aux angles arrondis, miroir rétroéclairé. Photos de pose et vidéo.",
    space: "Appartement sous les toits",
    works: "Bloc d’entrée avec banc, enfilade, console et miroir rétroéclairé",
    materials: "Bois aux tons rosés, plateau clair, éclairage intégré",
    services: ["renovation-interieure", "menuiserie-sur-mesure"],
  },
  "entree-pierre-et-bois": {
    title: "Entrée sur mesure : banc et rangements bois",
    description: "Aménagement d’une entrée : rangements toute hauteur dissimulés dans les panneaux de bois, banc, niche éclairée et console effet pierre.",
    space: "Entrée",
    works: "Rangements toute hauteur, banc, console suspendue, alcôve végétalisée",
    materials: "Bois, habillage effet pierre et marbre, éclairage intégré",
    services: ["bibliotheques-et-rangements", "agencement-interieur"],
  },
  "bureau-et-bibliotheque-lumineuse": {
    title: "Bureau et bibliothèque courbe sur mesure",
    description: "Bureau sur mesure à piètements cannelés et bibliothèque aux étagères courbes, sur un fond effet pierre éclairé. Réalisation en images.",
    space: "Espace de travail",
    works: "Bureau, bibliothèque courbe, rangements galbés, vitrine",
    materials: "Bois, fond effet pierre sombre, verre fumé, éclairage intégré",
    services: ["bibliotheques-et-rangements", "mobilier-sur-mesure"],
  },
  "arche-minerale-et-meuble-courbe": {
    title: "Meuble de vasque courbe sur mesure et arche",
    description: "Meuble d’angle galbé en bois recevant une vasque à poser, tablettes éclairées et arche en pierre rétroéclairée. Réalisation en images.",
    space: "Angle avec point d’eau",
    works: "Meuble bas d’angle galbé, tablettes éclairées, arche",
    materials: "Bois, pierre rétroéclairée, éclairage intégré",
    services: ["mobilier-sur-mesure", "agencement-interieur"],
  },
};
