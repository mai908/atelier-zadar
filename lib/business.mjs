// Faits publiés sur l'entreprise : source unique des pages, des données structurées, du plan du site et de llms.txt.
// N'ajouter ici que des informations confirmées par l'atelier (ni avis, ni certification, ni horaires supposés).
export const siteUrl = "https://www.atelierzadar.fr";

export const business = {
  name: "Atelier ZADAR",
  summary:
    "Entreprise générale de rénovation et d’aménagement intérieur, avec son propre atelier de menuiserie et de fabrication bois à Aulnay-sous-Bois.",
  slogan: "L’art du bois, l’excellence de l’espace",
  telephone: "+33611896762",
  displayPhone: "+33 6 11 89 67 62",
  email: "contact@atelierzadar.fr",
  street: "24 rue Germain Planque",
  // Code postal et position : Base Adresse Nationale (data.geopf.fr), relevés le 28/12/2026.
  postalCode: "93600",
  city: "Aulnay-sous-Bois",
  region: "Île-de-France",
  latitude: 48.951993,
  longitude: 2.475819,
};

export const departments = [
  ["75", "Paris"], ["77", "Seine-et-Marne"], ["78", "Yvelines"], ["91", "Essonne"],
  ["92", "Hauts-de-Seine"], ["93", "Seine-Saint-Denis"], ["94", "Val-de-Marne"], ["95", "Val-d’Oise"],
];

/** Pages publiques et date réelle de leur dernière modification de contenu (à changer avec le contenu, jamais automatiquement). */
export const pages = [
  { path: "/", label: "Accueil", updated: "2026-12-28" },
  { path: "/services", label: "Services", updated: "2026-12-28" },
  { path: "/realisations", label: "Réalisations", updated: "2026-12-28" },
  { path: "/galerie", label: "Galerie", updated: "2026-12-27" },
  { path: "/atelier", label: "Notre atelier", updated: "2026-12-28" },
  { path: "/zone-intervention", label: "Zone d’intervention", updated: "2026-12-28" },
  { path: "/questions-frequentes", label: "Questions fréquentes", updated: "2026-12-28" },
  { path: "/contact", label: "Contact", updated: "2026-12-28" },
  { path: "/mentions-legales", label: "Mentions légales", updated: "2026-12-28" },
  { path: "/confidentialite", label: "Confidentialité", updated: "2026-12-28" },
];
export const contentUpdated = "2026-12-28";
